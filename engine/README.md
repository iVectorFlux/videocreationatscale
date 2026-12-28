# Shared production engine

An agent writes a lesson. The studio renders its visuals, captions and audio consistently. One host owns the primary queue, rendering environment and local brand assets. No hosted service is required.

## Run a demo without claiming anything

From the repository directory with Node 20+, Python 3.9+ and FFmpeg 7 with libx264, the ebur128 and loudnorm filters and AAC available on PATH, run the following. On this Mac, source tools/env.sh to select the local FFmpeg. The checks and lesson preview do not need the private media bundle.

```sh
npm ci
npx playwright install chromium
source tools/env.sh
mkdir -p .local/example
cp examples/fractions.json .local/example/lesson.json
python3 tools/studio.py check .local/example
python3 tools/studio.py preview .local/example
npm test
```

**check** validates the input, renders all 756 lesson frames at phone resolution and samples a storyboard. Inspect storyboard.png, voice.json, captions.srt and post.txt. **preview** adds a 25.2-second silent lesson-only preview.mp4. Check the full video with sound after rendering. Neither command changes the queue. After a prior final export, drafts use draft.srt and draft-post.txt.

**render** needs the local brand/standard.wav and brand/outro-4k.mp4 matching media.sha256. Narrated jobs also need narration.wav. Only the coordinator needs full media. Rebuild the pilot locally with the already recorded lesson mix as follows.

```sh
mkdir -p .local/pilot
cp examples/foil.json .local/pilot/lesson.json
cp reference/study/source/lesson.wav .local/pilot/narration.wav
python3 tools/studio.py render .local/pilot
```

For a real episode use the folder assigned to the claim. Review AGENTS.md before starting. This path does not run agent-supplied JavaScript. New components belong in reviewed changes to the engine, with a test and example.

## Lesson contract

See [the JSON schema](lesson.schema.json) and [worked examples](../examples). Every agent supplies the same fields. Additional styling, arbitrary code, file URLs and unknown keys are rejected.

- version is 1. id is the assigned Z plus four digits. title is a short human title. Set post using [the writing guide](../editorial/README.md).
- scenes has 3–12 entries. Start at second zero, use increasing at values and allow 1.2 seconds or more per scene. Each runs until the next start or 25.2 seconds. heading is an array of up to three short lines, last line emphasised. Use an empty array for a visual-only beat after the opening. The first scene needs a heading.
- Every scene needs visual. Optional camera values are fixed, push or pull. Use a fixed camera for matched visual comparisons. Optional equation is a single short typeset text line, such as “3² + 4² = 5²”. Use Unicode, no LaTeX commands. Optional note labels units or conditions.
- speech has 3–26 timed rows with start, end and text. Leave breathing room and finish by 25 seconds. Each row is at most 84 characters, 26 characters per second and two 42-character lines. The engine appends the fixed brand speech cues.
- Use voice.json as a generation brief with the permitted voice workflow. No paid speech API is called by these scripts. Provide the resulting dry PCM WAV as narration.wav. Inspect the recording and adjust cue times to match. The final spoken cue must fit the actual recording. Maximum input duration is 25.25 seconds. The engine mixes the same brand/standard.wav under each voice. Never supply custom music. For the music-led alternative, set `"audio": "music"`, skip the voice API and omit narration.wav. Give every scene an understandable heading and matching timed speech text. The spoken outro stays unchanged. See [the grade-one example](../examples/apples.json).

| Visual kind | Data and meaning |
|---|---|
| apples | Integer from and to between 0 and 6. Apples enter or leave one by one. Set count to true on a stationary counting scene. |
| fraction | parts from 2 to 16 and filled from 0 to parts. Same circle size across scenes. |
| grid | rows and columns from 1 to 10, filled from 0 to capacity. Row-major order. |
| bars | items with label and nonnegative value, 2–5 items, optional unit suffix. One shared scale in a scene. |
| graph | values at equal x intervals with x and y captions. Zero is included in the y range. Use this for trends, not precise readings. |
| process | steps with two to four short labels, revealed in order. |
| words | words with two to four lines and a one-based focus index. |
| projectile | angle in degrees, speed in m/s and gravity in m/s². Ideal motion with level landing. Path fits the stage. Playback time is normalised. Compare numerical ranges, not timing. |
| pendulum | length in metres and gravity in m/s². Small-angle approximation in real time. |
| foil | Reserved for the Z0000 pilot mesh and absolute original timing. |

## Scaling across trusted machines

Run one coordinator checkout on a Mac or Linux host with persistent storage. Install dependencies there and restore local media. Use existing authenticated SSH access from trusted operators only. The SSH account has normal shell access. These commands provide coordination, not a sandbox for untrusted strangers. No daemon, credentials, hosting changes or external upload service is provisioned.

Each worker uses the same Git revision. Configure the existing SSH alias and the coordinator’s absolute repository directory. Use the local demonstration option only for tests.

```sh
export ZAWVEE_HOST=my-studio-alias
export ZAWVEE_ROOT='/absolute/path/to/studio'
python3 tools/team.py status
python3 tools/team.py claim --agent writer-02
# Set JOB to the returned relative path. Author script.md and lesson.json there.
python3 tools/studio.py check "$JOB"
python3 tools/studio.py preview "$JOB"
# Add narration.wav only for narrated mode.
python3 tools/team.py submit "$JOB"
```

The worker submits three allowed filenames at most. The coordinator receives no executable worker code. Limits are 64 KiB for lesson.json, 128 KiB for script.md and 15 MB per WAV. A successful submission creates SUBMITTED. Duplicate uploads are rejected. When a connection drops, inspect the authoritative claim before retrying. Do not create a second claim. The coordinator can correct files in place before rerendering. An interrupted transfer that left files without a marker needs inspection before resubmission.

On the coordinator, leave the two worker environment variables unset. Run the following from the repository.

```sh
source tools/env.sh
python3 tools/team.py pending
python3 tools/studio.py check --pending
python3 tools/studio.py render --pending
```

Each batch takes up to ten submitted jobs in slot order. Rendering proceeds sequentially to bound memory. A failed lesson leaves the other jobs eligible for processing and the batch exits nonzero. To select jobs explicitly, pass one to ten folder paths in place of --pending. Rendered jobs drop out of pending but remain claimed for review. Re-render a corrected job by its path.

Open watch.html for the local player, copy button and direct downloads. After finish, videos/latest.html opens the latest approved delivery. Each export includes master-4k.mp4, share.mp4, post.txt, captions.srt and render-report.json. The report records files, input hashes, normalised mix levels and the approved closing clip identity. New renders reset the review boxes. The coordinator must inspect the results, complete qa.json and run finish or the opt-in watcher from AGENTS.md. No job publishes itself. Keep actual queue changes and claim tokens out of Git commits. Back up the live queue and media separately.
