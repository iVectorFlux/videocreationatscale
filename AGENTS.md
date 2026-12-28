# Zawvee short video production rules

This file governs work inside this folder. Follow the current user brief first. Default assignment is one original 30-second K–12 video in English. Produce the files, review them and record completion. Include a conversational caption and two hashtags in post.txt every time. Do not post, change accounts or schedule recurring jobs unless asked. X is the first destination, followed by TikTok, Instagram Reels, YouTube Shorts and LinkedIn. Use one clean vertical master and one share copy without platform watermarks.

## Production entry point

Run commands from the Git root. In the local social media video platform folder, first enter studio. Read [the shared engine guide](engine/README.md) and [the caption guide](editorial/README.md). Each new episode needs lesson.json and script.md in its assigned folder. Narrated lessons also need a dry narration.wav. Use the same standard music for every lesson. The lesson author supplies a post hook, supporting line and one topic tag. The renderer adds #Zawvee, typography, timing, subtitles and closing artwork. Never invent reach or performance claims.

If ZAWVEE_HOST is configured, use tools/team.py for all assignments and submissions. Do not use the worker’s local queue. Finish and review on the coordinator only. If no host is configured, the local checkout is the coordinator.

### Quick start for any agent

1. Work from the Git root. Read the brief and claim exactly one topic unless asked for a batch. Use the coordinator when working remotely. Do not create another database, project tree or asset library.
2. Choose one target grade. For grades 1–6, start with [Mia shares her apples](examples/apples.json). Write a tiny story a child can follow with the sound off. For older learners, choose one idea to explain in depth.
3. Choose the audio mode before writing. Use the approved voice API if available for narration. If no voice service is available and narration was not specifically requested, use the music mode in section 8. Every mode uses the same track.
4. Write the post and story together. Check the storyboard, preview the timing, render both resolutions and complete QA. A remote submission alone is not a finished video.
5. **Show the finished video first in your reply.** Paste the complete post and two hashtags underneath it. Offer direct downloads. Follow section 11 even when a tool has already printed file paths.

## 1. Look before you design

1. Watch [Z0000, V2](reference/Zawvee-Float-v2.mp4) with sound. It establishes pacing, colour, purposeful movement, selective captions and a spoken platform close. The old bold headlines are superseded.
2. Watch the [native 4K typography study](reference/study/master-4k.mp4) or its [1080p copy](reference/study/share.mp4). Use the middle column of [the type comparison](reference/typography.png). The [V2 frame sequence](reference/sequence.jpg) is a fallback when videos are unavailable.
3. Inspect [the reusable 4K ending](brand/outro-4k.mp4). The hand, bounce, wordmark, domain and brand line are fixed. The standalone clip starts cleanly on paper and contains no foil or water. Use [the smaller ending](brand/outro.mp4) for previews. Both contain the spoken line. Never layer the line twice.
4. Use [the shared renderer](engine/stage.js) and adapt one of the [JSON examples](examples). Match the claim ID. Each brief includes three hook examples. Borrow their structure when the topic differs. The original template/film.js is reserved for maintaining legacy projects. Do not edit the renderer, font, logo, colour tokens or template to make an individual episode.
5. Treat the reference files, brand folder and shared template as read-only during an episode. Work only in the assigned job. If MP4s are missing, restore the media bundle as described in README.md. Design can start from the stills. Final export depends on the approved outro.

## 2. Set up and reserve work

Use a local Mac or Linux checkout with Python 3.9+, Node, Playwright with Chromium and FFmpeg with libx264 and AAC. Run commands from this project root. On this Mac, `source tools/env.sh` selects the local FFmpeg and existing Playwright if available. On another machine install FFmpeg on PATH, run `npm ci` and `npx playwright install chromium`. Set `CHROME=1` only to use an installed Google Chrome. Set `FFMPEG` to an absolute executable path when needed. Confirm `node -p "require('playwright/package.json').version"` and `ffmpeg -version`. The tracker itself needs only Python until finish. Use a local disk supporting POSIX file locks and atomic rename.

```sh
source tools/env.sh
python3 tools/tracker.py status
python3 tools/tracker.py list --count 10
python3 tools/tracker.py claim --agent editor-01
```

Replace editor-01 with your own unique worker ID. Save the returned ID, agent, token and folder. A claim is the sole assignment. A preview list reserves nothing. When the user names a particular idea, use `claim --agent editor-01 --id Z0007` instead of the default claim, substituting the appropriate available ID. If unavailable, inspect in_progress and created before doing anything. Resume the owner's job only with a coordinated handoff.

- One/day is the default. The first free local calendar date from today receives slot 01. Use `--date YYYY-MM-DD` for a specific earliest release date. These are planned release slots. Creation timestamps are UTC. The historical pilot has no reserved future slot.
- To produce ten in one session for ten daily releases use `claim --agent batch-01 --count 10`. To reserve ten on one date use `--count 10 --per-day 10` only when requested. Existing slots are skipped. A batch coordinator must hand off the returned jobs with the exact registered agent and token. Alternatively each worker claims independently. Never combine both approaches for one assignment.
- Work in `videos/YYYY-MM-DD/NN-Z####-token/`. The token separates retries. Never reuse another worker’s frames or audio. New local claims start with brief.json and qa.json. Keep all inputs and outputs directly in this folder. The engine manages temporary frames. Never copy the template, soundtrack or outro into every job. Store research, edit notes and asset provenance with the job. Use private storage for voice state and credentials.
- Look at the latest ten completed topics and current claims. Check the underlying explanation and visual trick, not just the title. Avoid repeating a concept with a cosmetic number change. When there is a genuine collision, release with the related ID in the reason and select a different explicit ID. Flag catalog corrections for the coordinator. Avoid changing an existing ID’s meaning.
- A single worker owns each job. Researchers and reviewers can supply notes without claiming again. Use one checkout for all workers. Git, email, copied JSON and file sync across machines cannot coordinate locks. For remote teams, one coordinator runs all queue commands in the authoritative checkout.

## 3. Decide what the viewer will learn

Write the following in script.md before drawing. Include the stable ID, exact grade target within the assigned range, one question, the expected wrong guess, one correct takeaway, the visual proof, timing, narration, selective screen text, sound cues, source notes and assumptions. Record a derivation for arithmetic and a reliable source for factual claims. Check changing facts against current primary sources. Topic titles are prompts to investigate. Correct misleading premises before scripting.

### Grades 1–6 always use a story

Give the child one familiar situation, one visible change and one question they can answer. Start with a person or animal doing something. Keep the same setting, objects and names until the end. A sentence like “Sam has three shells” is a complete opening. A definition of addition is not needed. Use this rule for every subject, including science. If a band crosses grade six, teach to the younger grade unless the brief explicitly targets an older learner.

| Grade | Story and language | Target lesson words |
|---|---|---|
| K–2 | Use objects the child can point to. Start with totals up to 5 or 10. Say one action per short sentence. | 20–32 |
| 3–4 | One everyday goal, one calculation or observation, one answer. Show groups or sharing with the actual objects. | 28–40 |
| 5–6 | Keep the story. Add one short “why” after the result. Introduce at most one new term and explain it with the picture. | 35–45 |
| 7–8 | Connect one observation to a labelled diagram or relationship. Define unfamiliar symbols as they appear. | 40–52 |
| 9–12 | Use one model, condition or short derivation. State assumptions and show why the result follows. | 45–60 |

For addition, bring the new objects into the original group one at a time. For subtraction, visibly move the given-away objects out of the group. Leave the rest in view. Count once at a natural pace, pointing to or labelling each object. Avoid simultaneous operations, mental shortcuts, negative numbers in early arithmetic, abstract counters when a familiar object would work, and screens full of equations. Do not jump to a new picture that simply announces the answer.

| Lesson | Opening | Change and question | Resolution |
|---|---|---|---|
| Grade 1 addition | Mia has two apples. | Sam brings one more. How many now? | Count together. Mia has three apples. |
| Grade 1 subtraction | Mia has five apples. | She gives two to Sam. How many are left? | Count the three remaining apples, then optionally show 5 − 2 = 3. |
| Grade 4 division | Three friends share twelve strawberries. | Give each friend one at a time. How many does each get? | Count four on each plate. |
| Grade 6 science | Noor spots a puddle in the playground. | After a sunny afternoon it is gone. Where did the water go? | Show water entering the air as invisible vapour. Name evaporation last. |

For grades 1–6, let the viewer guess for at least two seconds. Try 0–5 s for the setup, 5–10 s for the change, 10–15 s for the question and pause, 15–20 s for the visual answer and 20–25.2 s to restate it in the story. Only add a single short equation after the child sees the solution, if helpful. For non-maths lessons leave it out. Use these beats instead of the advanced timing table below. If the engine lacks the right illustration, request a reusable component or choose a clearer representation. Never bury the story under labels to compensate.

**Simplification check before rendering.** Can a child retell what happened in one sentence? Can they point to the answer without reading the equation? Can they tell why the objects changed? If any answer is no, remove a step or rewrite the scene. Do not speed up narration to fit.

Use examples that work across countries. Define units. Treat simulations as illustrations and label accelerated time, simplified scale or idealised conditions when relevant. Keep demonstrations safe for school audiences. Do not prompt children to share personal information. Use original or cleared visuals and audio. Keep source permissions with the job.

## 4. Write to the clock

For grades 7–12 use the beats below and the grade-specific word target above. Time the actual voice. Give viewers a guess before showing the answer. Let movement explain at least one beat without a headline. The first frame must work as a thumbnail. A concrete story setup can be the hook for younger learners. Avoid an opening logo, greeting, generic title sequence or long setup.

| Time | Picture and sound |
|---|---|
| 0–3 s | Ask one specific question. Start the relevant object moving immediately. |
| 3–7 s | Establish the first result or tempting mistake with visible evidence. |
| 7–13 s | Change one variable. Keep the object’s identity and matched scale clear. |
| 13–17 s | Show the surprising result, then give it a beat to register. |
| 17–22 s | Explain the mechanism. Use a cutaway, comparison, trace or labelled formula. |
| 22–25.2 s | Resolve the question in one short line. Finish speech by 25.0 s. Clear to warm paper by frame 755. |
| 25.2–30 s | Use the fixed 144-frame closing clip with sound. No extra CTA, hashtags or trailing black. |

These lesson beats can flex. The 25.2-second boundary is fixed. For a language lesson, animate words moving into context. For geometry, move the same pieces to demonstrate equality. For history, show one mechanism or map change. For physics, keep cause and response in the right order.

**Example for Z0001.** Compare one 12-inch pizza with two 8-inch pizzas of the same thickness. Reveal radii 6 and 4 before writing πr². Compare 36π with 2 × 16π square inches. Use the same pixels per inch on both sides. The single pizza has 12.5% more area than the two combined. Show the extra area rather than expecting young viewers to divide in their heads. This example is still available until claimed.

## 5. Direct the animation

Aim for an editorial science demonstration with convincing motion. Use clean vector geometry or a real 3D mesh for folds, depth and rotations. Avoid cartoon faces, stickers, artificial camera shake, decorative particle showers, heavy gradients, fake depth from image stretching and generic stock montages. One main object, one focal action and a stable camera are the default. A small highlight or realistic material variation is useful when it identifies the object.

- Draw in a 1080 × 1920 design coordinate system scaled 2× into a 2160 × 3840 canvas. Render fresh geometry and type at that resolution. An enlarged 1080p export is not a 4K master.
- Keep essential information roughly inside x 90–945, y 205–1510 in design units. Check the right controls, top crop and bottom caption region with phone overlays. Keep decorative water and backgrounds full bleed. If a caption is too wide, rewrite or break it before shrinking it.
- Plan contact, acceleration, gravity, inertia, shadows and occlusion together. A ripple begins at contact. A fold pivots on a crease. A graph draws as its quantity changes. Labels follow the correct part without covering the demonstration.
- Use 6–10 frames for small entries and 12–20 for substantial moves, with gentle ease-out on labels and ease-in/out for repositioning. Use true acceleration for free fall. Save the distinctive bounce for the logo. Avoid abrupt flashes. Hold key proof frames long enough to read aloud.
- Drive each frame from its index divided by 30. Seed any procedural texture. Re-rendering a frame out of order must give the same result. Review entry, mid-motion and resting frames separately.

## 6. Colour and typography

| Role | Colour | Use |
|---|---|---|
| Paper | #FCF9F4 | Default background, including the outro handoff |
| Ink | #181719 | Main words, lines and dot |
| Zawvee orange | #FF641B | One focal word, changed quantity or direction, and hand |
| Blue | #233BFA | Contrast, water, secondary value |
| Sky | #039FEF | Water edges and surface accents |
| Yellow | #FFC600 | Arrows over blue. On paper use dark ochre #BA8200 for large symbols or ink for small labels. |

Use ink on paper for reading. Keep colour assignments stable from question to answer. Pair colours with text, position or arrows. Keep small type high contrast. Do not rely on orange or yellow for fine print. One dominant accent and one comparison colour are enough.

Use the bundled Geist variable font. Wait for font loading before rendering and check apostrophes, symbols, subscripts, minus signs and units. Use a math typesetter or drawn subscripts where a glyph is missing. No synthetic bold, full-paragraph capitals, outlined text, fake handwritten headlines or unrelated fonts.

| Role | Size at 1080 design width | Weight | Tracking |
|---|---:|---:|---:|
| Opening question | 96–136 px | 520 | −0.033 em |
| Single emphasis or reveal | 118–156 px | 650 | −0.033 em |
| Short explanation | 70–106 px | 520–560 | −0.025 em |
| Diagram labels | 48–64 px | 500–570 | −0.015 em |
| Formula and subscript | 110–150 and 55–70 px | 620 | optical spacing |

Prefer two lines. Allow three short lines for the opening. Use line spacing around 1.05–1.15 times the type size. Let one stressed word carry the colour or heavier weight. Never use V2’s 790–820 headline weight throughout. The approved wordmark retains its original heavy weight. Keep headings visually centred by eye. Test at 360 px wide.

## 7. Selective captions and equations

Screen captions are emphasis. Show the question, an important change, the reveal and the takeaway. Omit redundant narration. Leave room for a silent visual beat. Maintain a separate full timed English SRT for accessibility, including the closing speech. Keep at most two subtitle lines, break at a phrase boundary, and sync to the recording. Check with subtitles enabled and disabled. Supply the social post separately in post.txt. Use one concrete, human opening and a supporting detail that rewards watching. Do not repeat the full transcript.

Use a formula when it makes the explanation easier. Introduce the idea visually, define symbols, then animate the comparison. Keep one relationship on screen at once. Ensure values, units, arrow lengths, direction and inequalities all agree. In the pilot the upward buoyant force is smaller than weight during sinking, then equal to weight for the resting floating boat. Avoid implying every foil ball sinks, or that buoyancy alone determines acceleration while drag is substantial. For young children, “upward push” and “weight” can be enough. Never force an equation into an unrelated topic.

## 8. Record, mix and close

**One soundtrack.** Every new render uses the same original Zawvee pilot instrumental at `brand/standard.wav`. The coordinator checks its SHA-256 against media.sha256. It starts at the beginning of the lesson, fades during the handoff and gives way to the supplied outro audio. Never generate or select new music for an episode, send music.wav with a job or mix a second track into narration. If missing, restore the current private media pack before final rendering. The Git repository deliberately excludes audio and video.

**Narrated mode** uses `"audio": "narrated"` or the default. Use one clear, friendly, conversational English narrator with natural curiosity and no exaggerated character voices. Keep the same voice across a series when available. For Sound the pilot used the Detroit planetarium guide from the VoiceCaster catalogue, ID `voice_vc_e73ffe29789c_4026c777cbb0498cb636720228260356`. Use the available audio skill and follow its voice and rights procedures. Read numbers and equations naturally. Check the delivered words and actual pauses by ear.

Use the generated voice.json as a timed brief. Call the agent’s authorised voiceover API using the configured series voice, adapting the fields to the provider. Voice IDs are provider-specific. Keep credentials in the agent’s secure configuration. The renderer does not request speech or spend API credits. Supply dry PCM narration.wav up to 25.2 seconds long. Leave the last 0.2 seconds clear. Align speech cues to the actual recording. The engine mixes the shared music quietly under speech. Only the original Z0000 reference mix bypasses the second music layer.

**Music-led mode** uses `"audio": "music"`. Use this when requested or when a worker has no voice API and spoken teaching is optional. Omit narration.wav. Do not call a voice service. Every scene needs a short readable heading showing the whole story. Put matching timed text in speech for the optional subtitle track. Let the moving objects tell the story even to children who cannot read fluently. The spoken brand ending remains intact. If narration is specifically required and unavailable, keep the job open and hand it to a voice-enabled worker.

Listen at normal volume. The final mix should be near −16 LUFS integrated, with peak at or below −1 dBTP. Avoid competing sounds. Never truncate words to meet the timing.

The ending says “Explore more with Zawvee, the learning platform for curious kids.” The brand sounds like “Zah-vee”. Always spell it **Zawvee** in prose and show **zawvee.com**. Use the exact orange hand and black dot from brand/zawvee_data.js, or the supplied transparent/white PNG for approved static placements. The closing animation already handles the rising hand, bounce, upward move, wordmark, platform line and website. The engine adds both closing subtitle cues automatically.

## 9. Render and inspect

Set JOB to the exact directory from the claim. Write lesson.json according to engine/lesson.schema.json. Include an original post object with hook, body and topicTag. Keep captions.srt for speech and post.txt for the shareable copy. Check and preview can run before audio is ready.

```sh
source tools/env.sh
JOB="videos/YYYY-MM-DD/NN-Z####-token"
python3 tools/studio.py check "$JOB"
python3 tools/studio.py preview "$JOB"
# After reviewing the storyboard, add narration.wav only for narrated lessons
python3 tools/studio.py render "$JOB"
ffmpeg -hide_banner -i "$JOB/share.mp4" -af ebur128=peak=true -f null -
```

On a remote worker, replace render with `python3 tools/team.py submit "$JOB"`. On a coordinator, use `python3 tools/studio.py render --pending` for up to ten submitted jobs. No background scheduling is assumed. Legacy episode maintainers may use tools/build.sh for old canvas jobs and must supply post.txt separately.

The script renders 756 lesson frames, appends the 144-frame outro and embeds optional English subtitles. It replaces renders in this job only. Preserve earlier approved versions separately. Review the final encoded master and share copy. A missing font, wrong resolution, silent voice or truncated closing line is a failed export. Use `bash tools/outro.sh` only for a coordinated rebuild of the canonical 4K clip from the brand source and supplied outro.mp4 audio.

| Export | Required specification |
|---|---|
| Master | master-4k.mp4, 2160 × 3840, progressive, 9:16, 30 fps constant, 900 frames, 30.00 s, H.264 CRF 15, Rec.709 yuv420p |
| Sharing | share.mp4, 1080 × 1920, same timing, Lanczos downsample from master, H.264 CRF 16, fast start |
| Audio | Stereo AAC, 48 kHz, 224 kb/s target. No competing second outro. |
| Text | UTF-8 captions.srt and selectable mov_text track. Keep platform text out of the picture. |

**Review checklist.** Complete the assigned qa.json after watching the export in real time. Enter the reviewer name, enough source_notes to verify the explanation and set each boolean true only after checking it.

- For grades 1–6, confirm the single story, visible action, thinking pause and answer in everyday language. Reject clutter, an early answer or unnecessary notation.
- post — Read post.txt aloud. Verify the hook fits the lesson, the copy sounds human and the only hashtags are #Zawvee and one topic tag. Edit the post fields in lesson.json if needed and render again.
- facts — Recompute numbers, signs, dimensions, phrasing and limiting conditions. Can a learner answer the opening question?
- rights — Verify provenance of visuals, audio, brand, fonts and any external material. Keep sensitive data out of commits.
- motion — Check the first frame, transitions, fastest movement, physical contacts and final rest. Look for frame jumps and visual artefacts.
- typography — Compare to the middle specimen. Check spacing, reading time, grammar, symbols and phone crop.
- audio — Confirm the standard music plays once and the brand line is audible. For narrated lessons listen from first word through the last syllable. Check balance, pronunciation, timing, silence and clipping.
- subtitles — Read the full track against speech, including the brand line. Avoid covering key graphics.
- outro — Inspect frames 755 and 756 and final hold. Confirm one clean handoff, no old lesson assets, correct logo, spoken platform and domain.
- phone_review — Inspect the 1080p copy at phone size, muted and with audio. Check both exports decode all the way through. A second reviewer can perform this check.

## 10. Immediately record the result

A successful render is a draft until reviewed. Final registration is part of delivery. Use the exact claim values. In a normal single-agent run finish directly.

```sh
python3 tools/tracker.py finish --id "$ID" --agent "$AGENT" --token "$TOKEN"
python3 tools/tracker.py status
python3 tools/tracker.py verify
```

For multiple workers, one coordinator may run `python3 tools/watch.py` in the foreground. It scans every 30 seconds until stopped. After review the worker uses `printf '%s' "$TOKEN" > "$JOB/READY"` instead of direct finish. For a one-time scan run `python3 tools/watch.py --once`. Wait for ARCHIVED and confirm the ID in created_videos.json. A failed scan renames READY to REVIEW_REQUIRED and prints the reason. Correct the problem, review again and reissue READY. Never use a bare MP4 as the approval signal. No watcher runs by default.

- queue/catalog.json preserves all 1,000 prompts. queue/topics.json contains only available items. queue/in_progress.json contains reservations. queue/created_videos.json holds the reference and completed work. Z0000 is the historical pilot and is excluded from the 1,000. Versions, thumbnails and platform copies do not count as additional lessons.
- Claims remove a topic from availability under an exclusive lock. Finish checks ownership, QA, files, duration, dimensions, frames, audio, decode and exact file hashes, then moves the ID from active to created. The automated checks cannot assess meaning, actual native resolution of source art or all subtitle and audio quality. Review remains necessary.
- The private working record is queue/state.json together with catalog.json and pilot.json. Never hand-edit generated lists. A crash between file replacements can briefly leave an old snapshot. Run `python3 tools/tracker.py sync` to regenerate it. Back up state and the catalogue before maintenance. Never reset an active queue to an empty state.
- If interrupted, keep the claim and resume from brief.json. Claims do not expire while an agent may still be rendering. To abandon a job, coordinate with the owner and run `python3 tools/tracker.py release --id "$ID" --agent "$AGENT" --token "$TOKEN" --reason "reason here"`. This restores availability, keeps old artifacts and invalidates the old token. Never release a completed job to make a revision.
- Verify checks archived export hashes. If a file is missing after transfer, restore its original bytes before concluding the topic is available. Retain previous approved versions and document revisions. Do not change archived files behind the tracker.
- Run `python3 tools/test_queue.py` in the configured environment after tracker changes. It operates in a temporary project. The media portion runs only when the local study exports are present.

## 11. Deliver in chat, ready to share

Use this order in Codex, Antigravity and any other host. Never send someone to browse a database or tree of production folders.

1. Put the **final share.mp4** in the first playable attachment or inline video preview. In Codex use the absolute share.mp4 path in inline media Markdown. Never substitute the silent lesson preview or storyboard. In other hosts use their native video attachment or artifact viewer. If inline playback is unavailable, lead with a clickable watch.html link and a direct MP4 download. Do not claim inline playback if the host cannot show it.
2. Provide direct links to share.mp4 and master-4k.mp4. Use absolute paths or accessible host attachments. For remote work transfer or attach the actual deliverables through an authorised channel. A coordinator-only path is not a worker download.
3. Read post.txt and paste its **exact full contents** in one clean copyable block, including line breaks and both hashtags. Do not add labels inside the block. Include links to post.txt and captions.srt separately. Never make the user open an extra file to copy the text.
4. Add a short note with ID, grade, planned release date, audio mode, review status and counts. Report any blocker. A finished video is not a published post. For batches, provide each video and its matching post together.
5. The renderer writes watch.html inside each job. After successful finish, videos/latest.html points to the last approved video and offers one-click copy and both downloads. Each individual watch.html remains stable. These local pages use relative paths. Do not send an HTML file alone without its media. Do not duplicate masters into additional delivery directories.
