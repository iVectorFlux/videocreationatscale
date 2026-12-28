"""Separate test workspaces share one coordinator through the actual stdin protocol."""

import concurrent.futures as cf
import json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d:
    base = Path(d)
    host = base / "host"
    for part in ("tools", "template", "queue", "editorial"):
        shutil.copytree(root / part, host / part)
    (host / "queue/state.json").write_text('{"active":{},"created":{},"released":[]}')
    env = dict(os.environ, ZAWVEE_HOST="local-test", ZAWVEE_ROOT=str(host))

    def client(i):
        worker = base / str(i)
        shutil.copytree(root / "tools", worker / "tools")
        cmd = [sys.executable, str(worker / "tools/team.py")]
        job = json.loads(
            subprocess.check_output(cmd + ["claim", "--agent", f"worker-{i}"], env=env)
        )[0]
        folder = worker / job["folder"]
        (folder / "lesson.json").write_text(
            json.dumps({"id": job["id"], "audio": "music" if i % 2 else "narrated"})
        )
        (folder / "script.md").write_text("fixture")
        if not i % 2:
            (folder / "narration.wav").write_bytes(b"fixture")
        send = cmd + ["submit", str(folder)]
        assert (
            json.loads(subprocess.check_output(send, env=env))["received"] == job["id"]
        )
        assert subprocess.run(send, env=env, capture_output=True).returncode != 0
        assert (host / job["folder"] / "SUBMITTED").exists()
        return job["id"]

    with cf.ThreadPoolExecutor(5) as pool:
        assert len(set(pool.map(client, range(10)))) == 10
    assert (
        len(
            json.loads(
                subprocess.check_output(
                    [sys.executable, str(host / "tools/team.py"), "pending"]
                )
            )
        )
        == 10
    )
    print("10 isolated workers, 10 unique central submissions. Resubmission rejected.")
