"""Shared JSON production path. All outputs are relative to the episode folder."""

import argparse
import fcntl
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import wave

from tracker import ROOT, delivery, media, read, require, sha, write

FF = os.environ.get("FFMPEG", "ffmpeg")
OUTRO = ROOT / "brand/outro-4k.mp4"


def run(*cmd):
    subprocess.run([str(x) for x in cmd], check=True)


def prepare_audio(job, work):
    source = job / "narration.wav"
    lesson = read(job / "lesson.json")
    bed = ROOT / "brand/standard.wav"
    expected = next(
        line.split()[0]
        for line in (ROOT / "media.sha256").read_text().splitlines()
        if line.endswith("brand/standard.wav")
    )
    require(
        bed.exists() and sha(bed) == expected,
        "Restore brand/standard.wav from the private media pack",
    )
    require(
        not (job / "music.wav").exists(),
        "Remove the per-job music file. Music is centrally supplied.",
    )
    if lesson.get("audio") == "music":
        require(not source.exists(), "Remove narration.wav or select narrated mode")
        run(
            FF,
            "-v",
            "error",
            "-y",
            "-i",
            bed,
            "-t",
            "25.2",
            "-af",
            "loudnorm=I=-21:TP=-3:LRA=9",
            "-ar",
            "48000",
            "-ac",
            "2",
            work / "source/lesson.wav",
        )
        return expected
    with wave.open(str(source), "rb") as audio:
        duration = audio.getnframes() / audio.getframerate()
    last = read(job / "lesson.json")["speech"][-1]["end"]
    require(
        last - 0.25 <= duration <= 25.25,
        "Supply narration.wav through the final cue, at most 25.2 s",
    )
    require(not silent(source), "Narration appears silent")
    pilot = ROOT / "reference/study/source/lesson.wav"
    premixed = lesson["id"] == "Z0000" and pilot.exists() and sha(source) == sha(pilot)
    args = [FF, "-v", "error", "-y", "-i", source]
    if not premixed:
        args += [
            "-i",
            bed,
            "-filter_complex",
            "[0:a]loudnorm=I=-17:TP=-3:LRA=9,apad,atrim=end=25.2[v];"
            "[1:a]loudnorm=I=-35:TP=-9:LRA=9[m];"
            "[v][m]amix=inputs=2:normalize=0:duration=first",
        ]
    run(*args, "-ar", "48000", "-ac", "2", "-t", "25.2", work / "source/lesson.wav")
    return expected


def silent(file):
    sound = subprocess.run(
        [
            FF,
            "-v",
            "error",
            "-i",
            str(file),
            "-vn",
            "-ac",
            "1",
            "-ar",
            "8000",
            "-f",
            "s16le",
            "-",
        ],
        capture_output=True,
        check=True,
    )
    return not any(abs(x) > 100 for x in memoryview(sound.stdout).cast("h"))


def check_export(work):
    hashes = {}
    for name, dim in [("master-4k.mp4", "2160x3840"), ("share.mp4", "1080x1920")]:
        path = work / name
        hashes[name] = media(path, dim)
        captions = subprocess.check_output(
            [FF, "-v", "error", "-i", str(path), "-map", "0:s:0", "-f", "srt", "-"]
        )
        require(
            captions.decode().split() == (work / "captions.srt").read_text().split(),
            "Caption round trip failed",
        )
    proc = subprocess.run(
        [
            FF,
            "-hide_banner",
            "-i",
            str(work / "share.mp4"),
            "-af",
            "ebur128=peak=true",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    summary = proc.stderr.split("Summary:")[-1]
    level = float(re.findall(r"I:\s+([-\d.]+) LUFS", summary)[-1])
    peak = float(re.findall(r"Peak:\s+([-\d.]+) dBFS", summary)[-1])
    require(
        -19 <= level <= -13 and peak <= -1, f"Review mix: {level} LUFS / {peak} dBTP"
    )
    return {"integrated_lufs": level, "peak_dbtp": peak, "files": hashes}


def produce(job, action):
    spec = job / "lesson.json"
    require(spec.exists(), f"Missing {spec}")
    if (job / "brief.json").exists():
        brief = read(job / "brief.json")
        require(brief["id"] == read(spec)["id"], "Lesson and claim IDs differ")
        if action == "render":
            require(
                not os.getenv("ZAWVEE_HOST"), "Render assigned jobs on the coordinator"
            )
            claim = read(ROOT / "queue/state.json")["active"].get(brief["id"])
            require(
                claim
                and claim["token"] == brief["token"]
                and (ROOT / claim["folder"]).resolve() == job,
                "No current local claim. Do not overwrite approved exports.",
            )
    if action == "render":
        expected = next(
            line.split()[0]
            for line in (ROOT / "media.sha256").read_text().splitlines()
            if line.endswith("brand/outro-4k.mp4")
        )
        require(
            OUTRO.exists() and sha(OUTRO) == expected,
            "Restore approved brand/outro-4k.mp4",
        )
    with (job / ".studio.lock").open("a") as lock, tempfile.TemporaryDirectory(
        dir=job
    ) as folder:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        work = Path(folder)
        src = work / "source"
        src.mkdir()
        inputs = {
            p.name: sha(p)
            for p in [spec, job / "narration.wav", job / "music.wav"]
            if p.exists()
        }
        if action == "render":
            music_hash = prepare_audio(job, work)
        run("node", ROOT / "engine/render.mjs", action, spec, src)
        for filename in ["voice.json", "captions.srt", "storyboard.png", "post.txt"]:
            (src / filename).replace(work / filename)
        if action == "preview":
            run(
                FF,
                "-v",
                "error",
                "-framerate",
                "30",
                "-i",
                src / "preview-frames/%04d.jpg",
                "-c:v",
                "libx264",
                "-pix_fmt",
                "yuv420p",
                "-crf",
                "17",
                "-movflags",
                "+faststart",
                work / "preview.mp4",
            )
        if action == "render":
            run("bash", ROOT / "tools/encode.sh", work)
            result = check_export(work)
            if (job / "brief.json").exists():
                require(
                    claim == read(ROOT / "queue/state.json")["active"].get(brief["id"]),
                    "Claim changed during render",
                )
            result.update(
                inputs=inputs,
                id=read(spec)["id"],
                outro=expected,
                music=music_hash,
                captions=sha(work / "captions.srt"),
                post=sha(work / "post.txt"),
                engine=1,
            )
            write(work / "render-report.json", result)
        require(
            inputs
            == {
                p.name: sha(p)
                for p in [spec, job / "narration.wav", job / "music.wav"]
                if p.exists()
            },
            "Input changed during build",
        )
        # Previews never replace captions belonging to an approved export.
        if action != "render" and (job / "share.mp4").exists():
            (work / "captions.srt").rename(work / "draft.srt")
            (work / "post.txt").rename(work / "draft-post.txt")
        if action == "render" and (job / "qa.json").exists():
            qa = read(job / "qa.json")
            write(
                job / "qa.json",
                {k: False if isinstance(v, bool) else v for k, v in qa.items()},
            )
        for p in work.iterdir():
            if p.is_file():
                p.replace(job / p.name)
        if action == "render":
            print(
                json.dumps(
                    delivery(job, job / "watch.html", read(spec)["title"]),
                    indent=2,
                    ensure_ascii=False,
                )
            )


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("action", choices=["check", "preview", "render"])
    ap.add_argument("jobs", nargs="*", type=Path)
    ap.add_argument(
        "--pending",
        action="store_true",
        help="Take up to ten submitted jobs in slot order",
    )
    args = ap.parse_args()
    if args.pending:
        require(
            not args.jobs and not os.getenv("ZAWVEE_HOST"),
            "Use --pending only on the coordinator without job paths",
        )
        args.jobs = [
            ROOT / row["folder"]
            for row in sorted(
                read(ROOT / "queue/in_progress.json"), key=lambda j: j["slot"]
            )
            if (ROOT / row["folder"] / "SUBMITTED").exists()
            and not (ROOT / row["folder"] / "share.mp4").exists()
        ][:10]
        if not args.jobs:
            print("No submissions waiting")
            sys.exit(0)
    require(1 <= len(args.jobs) <= 10, "Give 1–10 job directories")
    failed = []
    for job in args.jobs:
        try:
            produce(job.resolve(), args.action)
        except (
            ValueError,
            KeyError,
            IndexError,
            OSError,
            subprocess.CalledProcessError,
            wave.Error,
            EOFError,
        ) as exc:
            print(job, exc, file=sys.stderr)
            failed.append(str(job))
    if failed:
        sys.exit("Failed jobs: " + ", ".join(failed))
