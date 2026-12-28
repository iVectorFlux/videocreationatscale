"""One local workspace, one advisory lock, one atomic ledger. Python 3.9+, Unix."""

from pathlib import Path
from datetime import date, datetime, timedelta, timezone
import argparse, os, json, fcntl, tempfile, shutil, subprocess, re, hashlib, secrets, sys

ROOT = Path(__file__).resolve().parents[1]
Q = ROOT / "queue"
read = lambda p: json.loads(p.read_text())


def require(test, msg):
    if not test:
        raise ValueError(msg)


def stamp():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def write(p, data):
    with tempfile.NamedTemporaryFile(
        "w", dir=p.parent, suffix=".tmp", delete=False
    ) as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")
        f.flush()
        os.fsync(f.fileno())
    os.replace(f.name, p)


def sha(p):
    h = hashlib.sha256()
    with p.open("rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def commit(state, C):
    live, done = state["active"], state["created"]
    require(not (live.keys() & done.keys()), "Overlapping IDs")
    require((live.keys() | done.keys()) <= C.keys(), "Unknown ID in state")
    slots = [x["slot"] for x in [*live.values(), *done.values()]]
    require(len(slots) == len(set(slots)), "Duplicate release slot")
    todo = [v for k, v in C.items() if k not in live and k not in done]
    write(Q / "state.json", state)
    write(Q / "topics.json", todo)
    write(Q / "in_progress.json", [{**C[k], **v} for k, v in live.items()])
    write(
        Q / "created_videos.json",
        [read(Q / "pilot.json")] + [{**C[k], **v} for k, v in done.items()],
    )
    return {
        "available": len(todo),
        "claimed": len(live),
        "new_created": len(done),
        "reference": 1,
    }


def media(p, dim):
    require(p.is_file() and p.stat().st_size > 0, "Missing " + str(p))
    before = sha(p)
    ff = os.environ.get("FFMPEG", "ffmpeg")
    proc = subprocess.run(
        [
            ff,
            "-nostdin",
            "-hide_banner",
            "-xerror",
            "-i",
            str(p),
            "-map",
            "0:v:0",
            "-map",
            "0:a:0",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
    )
    report = proc.stderr.split("Output #")[0]
    require(
        proc.returncode == 0
        and "Duration: 00:00:30.00" in report
        and re.search(r"Video: h264.*yuv420p.*" + dim + r".*\b30 fps", report)
        and "Audio: aac" in report
        and "48000 Hz" in report
        and re.search(r"frame=\s*900\b", proc.stderr),
        "Invalid delivery " + str(p) + " " + report[-850:],
    )
    require(before == sha(p), "Media changed during check")
    return before


checks = [
    "post",
    "facts",
    "rights",
    "motion",
    "typography",
    "audio",
    "subtitles",
    "outro",
    "phone_review",
]


def main():
    require(
        not os.getenv("ZAWVEE_HOST"),
        "Worker shell: use tools/team.py or unset ZAWVEE_HOST on the coordinator",
    )
    ap = argparse.ArgumentParser()
    ap.add_argument(
        "command",
        choices=["status", "list", "claim", "release", "finish", "sync", "verify"],
    )
    ap.add_argument("--agent")
    ap.add_argument("--id")
    ap.add_argument("--token")
    ap.add_argument("--date", default=date.today().isoformat())
    ap.add_argument("--count", type=int, default=1)
    ap.add_argument("--per-day", type=int, default=1)
    ap.add_argument("--reason")
    a = ap.parse_args()
    topics = read(Q / "catalog.json")
    C = {x["id"]: x for x in topics}
    require(
        len(C) == len(topics) == len({x["topic"].casefold() for x in topics}),
        "Duplicate topic or ID",
    )
    cmd = a.command

    def load():
        return read(Q / "state.json")

    def owned(st):
        job = st["active"].get(a.id)
        require(
            job and job["token"] == a.token and job["agent"] == a.agent,
            "Need matching active ID, agent and token",
        )
        return job

    with (Q / ".lock").open("a") as lock:

        def enter():
            fcntl.flock(lock, fcntl.LOCK_EX)

        enter()
        st = load()
        active, done = st["active"], st["created"]
        stats = commit(st, C)
        if cmd in ["status", "sync"]:
            return stats
        if cmd == "list":
            return read(Q / "topics.json")[: a.count]
        if cmd == "verify":
            missing = []
            for row in read(Q / "created_videos.json"):
                for field, key in [
                    ("file", "sha256"),
                    ("master", "master_sha256"),
                    ("post", "post_sha256"),
                ]:
                    if field in row:
                        p = ROOT / row[field]
                        if not p.is_file() or sha(p) != row[key]:
                            missing.append(str(p))
            require(not missing, "Missing or altered media: " + str(missing))
            return stats
        if cmd == "claim":
            require(
                a.agent
                and a.agent.strip()
                and 1 <= a.count <= 10
                and 1 <= a.per_day <= 10,
                "Provide agent, count and per-day from 1 to 10",
            )
            require(not a.id or a.count == 1, "Pick a single ID or a batch")
            ids = [
                k
                for k in C
                if k not in active and k not in done and (not a.id or a.id == k)
            ][: a.count]
            require(len(ids) == a.count, "Unavailable or insufficient topics")
            occupied = {j["slot"] for j in [*active.values(), *done.values()]}
            day = date.fromisoformat(a.date)
            jobs = []
            for k in ids:
                while True:
                    slot = next(
                        (
                            f"{day}-{i:02}"
                            for i in range(1, a.per_day + 1)
                            if f"{day}-{i:02}" not in occupied
                        ),
                        None,
                    )
                    if slot:
                        break
                    day += timedelta(days=1)
                occupied.add(slot)
                token = secrets.token_hex(6)
                folder = Path("videos") / str(day) / f"{slot[-2:]}-{k}-{token}"
                path = ROOT / folder
                path.mkdir(parents=True)
                job = dict(
                    agent=a.agent,
                    token=token,
                    slot=slot,
                    claimed_at=stamp(),
                    folder=str(folder),
                )
                active[k] = job
                jobs.append({**C[k], **job})
                bank = Q.parent / "editorial/hooks.json"
                if bank.exists():
                    matches = [h for h in read(bank) if h["unit"] == C[k]["unit"]]
                    jobs[-1]["hook_examples"] = sorted(
                        matches, key=lambda h: h["id"] != k
                    )[:3]
                write(path / "brief.json", jobs[-1])
                write(
                    path / "qa.json",
                    {
                        "reviewer": "",
                        "source_notes": "",
                        **dict.fromkeys(checks, False),
                    },
                )
                shutil.copytree(
                    ROOT / "template",
                    path / "source",
                    ignore=shutil.ignore_patterns("frames", "stills", "node_modules"),
                )
            commit(st, C)
            return jobs
        job = owned(st)
        path = ROOT / job["folder"]
        if cmd == "release":
            require(a.reason, "Supply --reason")
            st["released"].append(
                dict(id=a.id, **active.pop(a.id), reason=a.reason, released_at=stamp())
            )
            return commit(st, C)
        fcntl.flock(lock, fcntl.LOCK_UN)
        renderlock = (path / ".studio.lock").open("a")
        fcntl.flock(renderlock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        qa = read(path / "qa.json")
        require(
            all(qa.get(x) is True for x in checks)
            and qa.get("reviewer", "").strip()
            and qa.get("source_notes", "").strip(),
            "Complete actual QA and source notes before finishing",
        )
        require(
            (path / "captions.srt").read_text().strip()
            and (path / "script.md").read_text().strip(),
            "Missing script or captions",
        )
        post = (path / "post.txt").read_text().strip()
        brand = read(ROOT / "editorial/brand.json")["name"]
        require(
            len(post) <= 260
            and post.count("#") == 2
            and re.search(
                r"\n#" + re.escape(brand) + r" #[A-Za-z][A-Za-z0-9]{1,23}$", post
            ),
            "Review post.txt and both hashtags",
        )
        post_hash = sha(path / "post.txt")
        master = path / "master-4k.mp4"
        share = path / "share.mp4"
        mh = media(master, "2160x3840")
        sh = media(share, "1080x1920")
        enter()
        st = load()
        require(owned(st) == job, "Claim changed")
        if (
            (path / "lesson.json").exists()
            or (path / "render-report.json").exists()
            or (path / "SUBMITTED").exists()
        ):
            report = read(path / "render-report.json")
            require(
                report["post"] == post_hash,
                "Post changed. Edit lesson.json and rebuild.",
            )
            require(
                report["id"] == a.id
                and report["files"] == {"master-4k.mp4": mh, "share.mp4": sh},
                "Export no longer matches render report",
            )
            inputs = {
                k: sha(path / k)
                for k in ["lesson.json", "narration.wav", "music.wav"]
                if (path / k).exists()
            }
            require(
                inputs == report["inputs"]
                and report["captions"] == sha(path / "captions.srt"),
                "Render inputs or captions changed. Rebuild and review.",
            )

        require(
            post_hash == sha(path / "post.txt")
            and qa == read(path / "qa.json")
            and mh == sha(master)
            and sh == sha(share),
            "Review changed files again",
        )
        require(
            all(
                v["sha256"] != sh and v.get("master_sha256") != mh
                for v in [read(Q / "pilot.json"), *st["created"].values()]
            ),
            "Duplicate file",
        )
        row = st["active"].pop(a.id)
        row.pop("token")
        require(
            not any(v.get("post_sha256") == post_hash for v in st["created"].values()),
            "Duplicate post",
        )
        row.update(
            post=str((path / "post.txt").relative_to(ROOT)),
            post_sha256=post_hash,
            created_at=stamp(),
            file=str(share.relative_to(ROOT)),
            master=str(master.relative_to(ROOT)),
            sha256=sh,
            master_sha256=mh,
            reviewer=qa["reviewer"],
        )
        st["created"][a.id] = row
        return commit(st, C)


if __name__ == "__main__":
    try:
        print(json.dumps(main(), ensure_ascii=False, indent=2))
    except (OSError, ValueError, KeyError) as exc:
        sys.exit(str(exc))
