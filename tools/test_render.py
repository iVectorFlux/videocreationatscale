"""CI smoke tests need the font and Chromium but no media or credentials."""

from pathlib import Path
import json, subprocess, tempfile, hashlib

root = Path(__file__).resolve().parents[1]


def check(path, d, fail=False):
    p = subprocess.run(
        ["node", str(root / "engine/render.mjs"), "check", str(path), str(d)],
        capture_output=True,
        text=True,
    )
    assert (p.returncode != 0) == fail, p.stderr
    if fail:
        assert "Reword long label" in p.stderr
        return
    assert (
        json.loads((d / "voice.json").read_text())["transcript"]
        == json.loads(path.read_text())["speech"]
    )
    post = (d / "post.txt").read_text()
    assert "#Zawvee #" in post and len(post.strip()) <= 260
    return hashlib.sha256((d / "storyboard.png").read_bytes()).hexdigest()


with tempfile.TemporaryDirectory() as folder:
    d = Path(folder)
    examples = sorted((root / "examples").glob("*.json"))
    results = [check(path, d) for path in examples]
    assert len(set(results)) == len(examples)
    assert results[0] == check(examples[0], d)
    demo = json.loads(examples[-1].read_text())
    demo["scenes"][0]["visual"] = {"kind": "pendulum", "length": 1, "gravity": 9.81}
    test = d / "test.json"
    test.write_text(json.dumps(demo))
    check(test, d)
    demo["scenes"][0]["heading"] = ["W" * 26]
    test.write_text(json.dumps(demo))
    check(test, d, True)
    print(
        "Frame checks passed. Distinct storyboards, repeatable output, pendulum and overflow checks passed."
    )

if (root / "brand/standard.wav").exists():
    import shutil, wave
    from studio import prepare_audio, silent

    with tempfile.TemporaryDirectory() as folder:
        d = Path(folder)
        (d / "source").mkdir()
        shutil.copy(root / "examples/apples.json", d / "lesson.json")
        prepare_audio(d, d)
        audio = d / "source/lesson.wav"
        assert not silent(audio)
        with wave.open(str(audio), "rb") as wav:
            assert wav.getnframes() == 25.2 * 48000
        # Exercise the mix filter without sending a request to a voice provider.
        audio.replace(d / "narration.wav")
        shutil.copy(root / "examples/fractions.json", d / "lesson.json")
        prepare_audio(d, d)
        assert not silent(audio)
        with wave.open(str(audio), "rb") as wav:
            assert wav.getnframes() == 25.2 * 48000
        print("Standard track and narration mix paths passed.")
