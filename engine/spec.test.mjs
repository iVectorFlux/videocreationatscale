import test from "node:test";
import assert from "node:assert/strict";
import { validate, subtitles } from "./spec.mjs";
import fs from "node:fs";
const load = (name) =>
  JSON.parse(
    fs.readFileSync(new URL("../examples/" + name + ".json", import.meta.url)),
  );
for (const name of ["foil", "metaphor", "fractions", "projectile"]) {
  test(name + " authored example", () => {
    const { speech } = validate(load(name));
    const srt = subtitles(speech);
    assert.ok(srt.includes("00:00:25,950 --> 00:00:27,550"));
    assert.equal(srt.split("Zawvee").length, 2);
    assert.ok(
      srt
        .trim()
        .split("\n")
        .every((s) => s.length <= 42),
    );
  });
}
for (const [reason, mutate] of Object.entries({
  "arbitrary styling": (x) => (x.scenes[0].font = "Comic Sans"),
  "unsupported component": (x) => (x.scenes[1].visual.kind = "custom"),
  "unavailable parts": (x) => (x.scenes[0].visual.filled = 7),
  "too many dots": (x) => (x.scenes[3].visual.filled = 9),
  "gap at start": (x) => (x.scenes[0].at = 2),
  "unordered scenes": (x) => (x.scenes[2].at = 1),
  "overlapping captions": (x) => (x.speech[1].start = 1),
  "speech past handoff": (x) => (x.speech.at(-1).end = 28),
  "rapid subtitles": (x) => (x.speech[0].end = 0.31),
  "empty bars": (x) =>
    (x.scenes[0].visual = {
      kind: "bars",
      items: [
        { value: 0, label: "A" },
        { value: 0, label: "B" },
      ],
    }),
  "borrowed pilot": (x) => (x.scenes[0].visual = { kind: "foil" }),
})) {
  test("reject " + reason, () => {
    const x = load("fractions");
    mutate(x);
    assert.throws(() => validate(x));
  });
}

import { postText } from "./spec.mjs";
test("every release has one universal post and two tags", () => {
  for (const name of ["foil", "fractions", "metaphor", "projectile"]) {
    const post = postText(load(name).post);
    assert.match(post, /\n\n#Zawvee #[A-Za-z0-9]+\n$/);
    assert.equal(post.match(/#/g).length, 2);
    assert.ok(post.trim().length <= 260);
  }
});
test("prevent incomplete posts and duplicated branding", () => {
  for (const fields of [
    { hook: "[insert question]" },
    { body: "Zawve is here" },
    { topicTag: "Zawvee" },
    { body: "a".repeat(170), hook: "b".repeat(110) },
  ]) {
    const spec = load("foil");
    Object.assign(spec.post, fields);
    assert.throws(() => validate(spec));
  }
});
test("250 distinct hooks across 50 units match catalog IDs", () => {
  const hooks = JSON.parse(
    fs.readFileSync(new URL("../editorial/hooks.json", import.meta.url)),
  );
  const catalog = JSON.parse(
    fs.readFileSync(new URL("../queue/catalog.json", import.meta.url)),
  );
  assert.equal(hooks.length, 250);
  assert.equal(new Set(hooks.map((h) => h.hook)).size, 250);
  assert.equal(new Set(hooks.map((h) => h.id)).size, 250);
  assert.equal(new Set(hooks.map((h) => h.unit)).size, 50);
  for (const h of hooks) {
    assert.equal(catalog.find((a) => a.id === h.id).unit, h.unit);
    assert.ok(h.hook.length <= 112);
  }
});
test("music-only apple story keeps one action visible and counts before the equation", () => {
  const story = validate(load("apples"));
  assert.equal(story.audio, "music");
  assert.deepEqual(
    story.scenes.map((s) => s.visual.to),
    [5, 3, 3, 3, 3],
  );
  assert.ok(story.scenes.slice(0, -1).every((s) => !s.equation));
  story.scenes[1].heading = [];
  assert.throws(() => validate(story), /readable story/);
});
