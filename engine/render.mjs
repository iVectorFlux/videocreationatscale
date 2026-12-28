import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { validate, subtitles, postText } from "./spec.mjs";
const [action, file, dir] = process.argv.slice(2);
if (!["check", "preview", "render"].includes(action) || !dir)
  throw Error("Expected check|preview|render lesson.json output-directory");
const spec = validate(JSON.parse(fs.readFileSync(file)));
const srt = subtitles(spec.speech);
const write = (name, data) => fs.writeFileSync(path.join(dir, name), data);
const browser = await chromium.launch(
  process.env.CHROME ? { channel: "chrome" } : {},
);
async function pageFor(scale) {
  const page = await browser.newPage();
  await page.goto(new URL("./stage.html", import.meta.url).href);
  await page.evaluate(
    async ({ spec, scale }) => {
      const faces = await document.fonts.load("520 100px Geist");
      if (!faces.length) throw Error("Geist failed to load");
      canvas.width = 1080 * scale;
      canvas.height = 1920 * scale;
      window.lesson = spec;
    },
    { spec, scale },
  );
  return page;
}
try {
  const page = await pageFor(1 / 3);
  const sheet = await page.evaluate(() => {
    const samples = lesson.scenes.map((s, i) =>
      Math.floor(
        (s.at + 0.68 * ((lesson.scenes[i + 1]?.at ?? 25.2) - s.at)) * 30,
      ),
    );
    const sheet = document.createElement("canvas"),
      cols = Math.min(4, samples.length);
    sheet.width = cols * 270;
    sheet.height = Math.ceil(samples.length / cols) * 480;
    const g = sheet.getContext("2d");
    g.fillStyle = paper;
    g.fillRect(0, 0, sheet.width, sheet.height);
    for (let i = 0; i < 756; i++) {
      frame(lesson, i);
      const j = samples.indexOf(i);
      if (j !== -1) {
        const pixels = ctx.getImageData(0, 0, 360, 640).data;
        let marked = 0;
        for (let k = 0; k < pixels.length; k += 16)
          if (pixels[k] < 220 || pixels[k + 1] < 210) marked++;
        if (marked < 150) throw Error("Blank scene " + (j + 1));
        g.drawImage(
          canvas,
          (j % cols) * 270,
          Math.floor(j / cols) * 480,
          270,
          480,
        );
      }
    }
    return sheet.toDataURL("image/png").split(",")[1];
  });
  fs.mkdirSync(dir, { recursive: true });
  write("storyboard.png", Buffer.from(sheet, "base64"));
  write("captions.srt", srt);
  write("post.txt", postText(spec.post));
  write(
    "voice.json",
    JSON.stringify(
      {
        ...(spec.audio === "music" ? { skipNarration: true } : {}),
        seconds: 25.2,
        voice_id: "voice_vc_e73ffe29789c_4026c777cbb0498cb636720228260356",
        caption: {
          description:
            "Warm, curious, close studio narration for one learner. Natural pauses. Clear, unhurried reveal.",
        },
        transcript: spec.speech,
      },
      null,
      2,
    ),
  );
  if (action !== "check") {
    const full = action === "render",
      dest = full ? "frames" : "preview-frames";
    fs.mkdirSync(path.join(dir, dest), { recursive: true });
    let cursor = 0;
    const pages = full
      ? await Promise.all(Array.from({ length: 3 }, () => pageFor(2)))
      : [page];
    await Promise.all(
      pages.map(async (p) => {
        while (cursor < 756) {
          const index = cursor++;
          const bytes = await p.evaluate((i) => {
            frame(lesson, i);
            return canvas.toDataURL("image/jpeg", 0.97).split(",")[1];
          }, index);
          write(
            dest + "/" + String(index).padStart(4, "0") + ".jpg",
            Buffer.from(bytes, "base64"),
          );
        }
      }),
    );
  }
  console.log(spec.id, action, "passed", spec.scenes.length, "scenes");
} finally {
  await browser.close();
}
