# Zawvee social video platform

**Watch the latest finished video** by opening `videos/latest.html` after the first approved job. The player includes a copy button for the post and hashtags, plus 1080p and 4K downloads. Each agent should also show the finished video and paste the caption in chat.

For grades 1–6, use [the apple story](examples/apples.json) as the teaching model. The foil studies below are visual references. All new lessons share the same instrumental track. Use music-led mode when narration is optional and no voice API is configured.

[Engine and setup](engine/README.md) · [Teaching examples](examples) · [Caption guide](editorial/README.md) · [250 hooks](editorial/hooks.json)

Local workspace users should enter `studio` first. The top-level videos link points to the same workspace. Run `npm ci` and `npx playwright install chromium` once on a new machine. Only the final render host needs the media bundle.

![A fractions lesson rendered by the shared engine](editorial/fractions.png)

[Production rules](AGENTS.md) · [1,000 topic catalogue](queue/catalog.json) · [Available now](queue/topics.json) · [Claims](queue/in_progress.json) · [Completed](queue/created_videos.json)

**Start here** — watch [the revised 4K study](reference/study/master-4k.mp4) or its [phone copy](reference/study/share.mp4). Compare [the original V2](reference/Zawvee-Float-v2.mp4). Both are one episode, Z0000. Use the middle type treatment below.

![Three treatments of the same frame](reference/typography.png)

Run in this directory on the configured Mac. The first three commands only inspect the queue.

```sh
source tools/env.sh
python3 tools/tracker.py status
python3 tools/tracker.py list --count 10
```

For a new agent, give it the following assignment.

> Read AGENTS.md and inspect both visual references. Use your unique worker name. Claim one available topic. Write lesson.json and script.md. Preview the lesson, use the standard music with dry narration if available, then deliver the 4K and 1080p exports, full subtitles and post.txt with two hashtags. Review and finish the claim. Embed the finished video and paste the exact post in chat. If working remotely submit to the coordinator for rendering and review. Report the dated files and queue status. Leave publishing to me.

## How many videos for one million views?

Count each original once. Add its views on X, TikTok, Instagram Reels, YouTube Shorts and LinkedIn over the same window, for example each post’s first 30 days. The sum can include repeat viewers and different platform counting methods. These are arithmetic scenarios, not audience forecasts.

| Average combined views per original | Originals needed | Days at 1/day | Production days at 10/day |
|---:|---:|---:|---:|
| 250 | 4,000 | 4,000 | 400 |
| 500 | 2,000 | 2,000 | 200 |
| 1,000 | 1,000 | 1,000 | 100 |
| 2,500 | 400 | 400 | 40 |
| 5,000 | 200 | 200 | 20 |
| 10,000 | 100 | 100 | 10 |
| 25,000 | 40 | 40 | 4 |
| 100,000 | 10 | 10 | 1 |

After 30 originals have a complete measurement window, compute the mean combined views per original. Divide the remaining goal by that mean and round up. Check the median too, since a single breakout can inflate the mean. With zero views the estimate is undefined. Batch production still leaves one scheduled release per day unless explicitly changed. Allow time for posts to accumulate views.

## Sharing

The source and reference stills are in Git. Full media stays local. The Git exclusions keep MP4s, audio, render frames, local binaries and dependencies out of a normal commit. Source, screenshots, small brand assets and JSON travel with the text. Use [media.sha256](media.sha256) to restore the reference videos and audio to their exact paths from the media bundle. Unpack the separately supplied local-media.zip from the project root. For a fresh workspace, extract the startup archive first, then the media archive in the same directory. Never overwrite an active queue with a starter copy. Run `shasum -a 256 -c media.sha256`. Keep the real queue on one shared local checkout. Separate clones cannot coordinate claims. See AGENTS.md for setup and recovery.
