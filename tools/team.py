"""Trusted team transport using an existing SSH account. No server or open port added."""

import argparse
import base64
import fcntl
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import sys
import tempfile
from tracker import ROOT, Q, read, require, write

FILES = {
    "lesson.json": 65536,
    "script.md": 131072,
    "narration.wav": 15000000,
}


def receive(message):
    action = message["action"]
    if action in ("claim", "status"):
        cmd = [sys.executable, str(ROOT / "tools/tracker.py"), action]
        if action == "claim":
            for key in ("agent", "count", "per_day", "date", "id"):
                if message.get(key) is not None:
                    cmd.extend(["--" + key.replace("_", "-"), str(message[key])])
        return json.loads(subprocess.check_output(cmd))
    require(action == "submit", "Unknown worker action")
    files = message["files"]
    require(
        set(files) <= FILES.keys() and set(files) >= {"lesson.json", "script.md"},
        "Unexpected or missing file",
    )
    data = {k: base64.b64decode(v, validate=True) for k, v in files.items()}
    require(all(0 < len(v) <= FILES[k] for k, v in data.items()), "Invalid file sizes")
    key = message["id"]
    lesson = json.loads(data["lesson.json"])
    require(lesson["id"] == key, "Wrong topic ID")
    require(
        ("narration.wav" in data) == (lesson.get("audio") != "music"),
        "Narration must match audio mode",
    )
    require(data["script.md"].decode().strip(), "Empty script")
    with (Q / ".lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        record = read(Q / "state.json")["active"].get(key)
        require(
            record
            and record["agent"] == message["agent"]
            and record["token"] == message["token"],
            "Invalid or expired claim",
        )
        job = ROOT / record["folder"]
        with (job / ".studio.lock").open("a") as renderlock:
            fcntl.flock(renderlock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            require(
                not any(
                    (job / name).exists()
                    for name in [*FILES, "READY", "SUBMITTED", "share.mp4"]
                ),
                "Already submitted or locally edited. Coordinator must review.",
            )
            with tempfile.TemporaryDirectory(dir=job) as d:
                for name, body in data.items():
                    (Path(d) / name).write_bytes(body)
                for name in data:
                    (Path(d) / name).replace(job / name)
                write(job / "SUBMITTED", {"id": key})
        return {"received": key, "slot": record["slot"]}


def send(message):
    host = os.environ.get("ZAWVEE_HOST", "")
    directory = os.environ.get("ZAWVEE_ROOT", "")
    require(
        re.fullmatch(r"[a-zA-Z0-9_][a-zA-Z0-9_@.-]*", host)
        and directory.startswith("/"),
        "Set ZAWVEE_HOST and absolute ZAWVEE_ROOT",
    )
    # Only the operator-configured path goes into the remote shell. Job data travels over stdin.
    cmd = [
        "ssh",
        "-T",
        "-o",
        "BatchMode=yes",
        host,
        "cd " + shlex.quote(directory) + " && python3 tools/team.py receive",
    ]
    if host == "local-test":
        cmd = [sys.executable, str(Path(directory) / "tools/team.py"), "receive"]
    return json.loads(subprocess.check_output(cmd, input=json.dumps(message).encode()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="action", required=True)
    for name in ("status", "receive", "pending"):
        commands.add_parser(name)
    claim = commands.add_parser("claim")
    claim.add_argument("--agent", required=True)
    claim.add_argument("--id")
    claim.add_argument("--date")
    claim.add_argument("--count", type=int, default=1)
    claim.add_argument("--per-day", type=int, default=1)
    commands.add_parser("submit").add_argument("folder", type=Path)
    args = parser.parse_args()
    if args.action == "receive":
        os.environ.pop("ZAWVEE_HOST", None)
        return receive(json.loads(sys.stdin.buffer.read(42000000)))
    if args.action == "pending":
        return [
            row["folder"]
            for row in read(Q / "in_progress.json")
            if (ROOT / row["folder"] / "SUBMITTED").exists()
            and not (ROOT / row["folder"] / "share.mp4").exists()
        ]
    if args.action == "submit":
        p = args.folder
        b = read(p / "brief.json")
        msg = {k: b[k] for k in ("agent", "token", "id")}
        files = {}
        for name, limit in FILES.items():
            if name == "narration.wav" and not (p / name).exists():
                continue
            require((p / name).stat().st_size <= limit, "File too large: " + name)
            files[name] = base64.b64encode((p / name).read_bytes()).decode()
        return send(dict(msg, action="submit", files=files))
    response = send(vars(args))
    if args.action == "claim":
        for job in response:
            folder = (ROOT / job["folder"]).resolve()
            require((ROOT / "videos") in folder.parents, "Invalid coordinator path")
            folder.mkdir(parents=True, exist_ok=True)
            write(folder / "brief.json", job)
    return response


if __name__ == "__main__":
    try:
        print(json.dumps(main(), indent=2))
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as e:
        sys.exit(str(e))
