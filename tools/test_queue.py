"""Run in an isolated project. Never claims live jobs."""

import concurrent.futures as cf, tempfile, subprocess, shutil, json, sys
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d:
    tmp = Path(d)
    shutil.copytree(root / "editorial", tmp / "editorial")
    (tmp / "tools").mkdir()
    (tmp / "queue").mkdir()
    shutil.copy(root / "tools/tracker.py", tmp / "tools")
    shutil.copy(root / "tools/watch.py", tmp / "tools")
    for i in ["catalog", "pilot"]:
        shutil.copy(root / f"queue/{i}.json", tmp / "queue")
    (tmp / "queue/state.json").write_text('{"active":{},"created":{},"released":[]}')
    shutil.copytree(root / "template", tmp / "template")

    def run(*args, fail=False):
        r = subprocess.run(
            [sys.executable, str(tmp / "tools/tracker.py"), *args],
            text=True,
            capture_output=True,
        )
        assert (r.returncode != 0) == fail, (r.stdout, r.stderr)
        if not fail:
            return json.loads(r.stdout)

    def claim(n):
        return run("claim", "--agent", str(n))[0]

    with cf.ThreadPoolExecutor(8) as pool:
        jobs = list(pool.map(claim, range(10)))
    assert len({j["id"] for j in jobs}) == len({j["slot"] for j in jobs}) == 10
    assert all(
        len(j["hook_examples"]) == 3 and j["hook_examples"][0]["id"] == j["id"]
        for j in jobs
    )
    j = jobs[0]
    key = ["--id", j["id"], "--agent", j["agent"], "--token", j["token"]]
    run("release", *key, "--token", "wrong", "--reason", "test", fail=True)
    run("finish", *key, fail=True)
    run("release", *key, "--reason", "test")
    assert run("status")["available"] == 991
    batch = run(
        "claim",
        "--agent",
        "batch",
        "--count",
        "10",
        "--per-day",
        "10",
        "--date",
        "2099-01-01",
    )
    assert len({b["slot"] for b in batch}) == 10 and batch[0]["id"] == j["id"]
    run("finish", *key, fail=True)
    print(
        "Concurrent claims, slot allocation, ownership, incomplete QA, release, batch and stale-token checks passed."
    )
    study = root / "reference/study"
    if (study / "share.mp4").exists():
        for j in jobs[1:3]:
            p = tmp / j["folder"]
            for file in ("master-4k.mp4", "share.mp4", "captions.srt"):
                shutil.copy(study / file, p)
            (p / "script.md").write_text("test only")
            name = json.loads((tmp / "editorial/brand.json").read_text())["name"]
            (p / "post.txt").write_text(j["id"] + " test only\n#" + name + " #Physics")
            qa = p / "qa.json"
            qa.write_text(
                json.dumps(
                    {
                        k: "test" if v == "" else True
                        for k, v in json.loads(qa.read_text()).items()
                    }
                )
            )
            key = ["--id", j["id"], "--agent", j["agent"], "--token", j["token"]]
            if j == jobs[1]:
                (p / "READY").write_text(j["token"])
                subprocess.run(
                    [sys.executable, str(tmp / "tools/watch.py"), "--once"], check=True
                )
                assert not (p / "source").exists()
                assert (p / "watch.html").exists()
                latest = (tmp / "videos/latest.html").read_text()
                assert p.name + "/share.mp4" in latest and "#Zawvee #Physics" in latest
                assert (p / "ARCHIVED").exists() and run("status")["new_created"] == 1
                run("claim", "--agent", "test", "--id", j["id"], fail=True)
                assert (
                    json.loads((tmp / "queue/created_videos.json").read_text())[1]["id"]
                    == j["id"]
                )
            else:
                run("finish", *key, fail=True)
        print(
            "Decoded both deliveries, archived a test job, rejected duplicate claim and duplicate media."
        )
