import Ajv from "ajv";
import fs from "node:fs";
const brand = JSON.parse(
  fs.readFileSync(new URL("../editorial/brand.json", import.meta.url)),
).name;
const schema = JSON.parse(
  fs.readFileSync(new URL("./lesson.schema.json", import.meta.url)),
);
const conforms = new Ajv().compile(schema);
function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
export function validate(spec) {
  if (!conforms(spec)) {
    const errors = conforms.errors;
    const relevant = errors.filter((e) => {
      const index = e.instancePath.match(/^\/scenes\/(\d+)\/visual/)?.[1];
      if (index === undefined) return true;
      const option = e.schemaPath.match(/oneOf\/(\d+)/)?.[1];
      return (
        option === undefined ||
        schema.properties.scenes.items.properties.visual.oneOf[option]
          .properties.kind.const === spec.scenes[index].visual?.kind
      );
    });
    throw Error(
      relevant
        .map(
          (e) =>
            e.instancePath + " " + e.message + " " + JSON.stringify(e.params),
        )
        .join("\n"),
    );
  }
  assert(
    spec.scenes[0].at === 0 && spec.scenes[0].heading.length,
    "Show a hook at zero",
  );
  for (const [i, { at, visual: v, camera }] of spec.scenes.entries()) {
    const check = (ok, msg) => assert(ok, "Scene " + (i + 1) + ": " + msg);
    check(
      (spec.scenes[i + 1]?.at ?? 25.2) - at >= 1.2 - 1e-8,
      "Allow at least 1.2 seconds per scene, in order",
    );
    if (spec.audio === "music")
      check(
        spec.scenes[i].heading.length > 0,
        "Give music-only lessons a readable story in every scene",
      );
    if (v.kind === "grid")
      check(v.filled <= v.rows * v.columns, "Grid capacity exceeded");
    if (v.kind === "fraction")
      check(v.filled <= v.parts, "Fraction exceeds one whole");
    if (v.kind === "words")
      check(v.focus <= v.words.length, "Missing focus word");
    if (v.kind === "bars")
      check(
        v.items.some((a) => a.value > 0),
        "At least one bar must be positive",
      );
    if (v.kind === "graph")
      check(
        v.values.some((a) => a !== 0),
        "Empty scale",
      );
    if (v.kind === "foil")
      check(
        !camera && spec.id === "Z0000",
        "Foil is the continuous pilot only",
      );
  }
  spec.speech.forEach(({ start, end, text }, i) => {
    assert(
      start >= (spec.speech[i - 1]?.end ?? 0) && end - start >= 0.3,
      "Check speech order and duration at cue " + (i + 1),
    );
    assert(
      text.length / (end - start) <= 26,
      "Too fast to read at cue " + (i + 1),
    );
  });
  postText(spec.post);
  return spec;
}
function timestamp(t) {
  return new Date(Math.round(t * 1000))
    .toISOString()
    .slice(11, 23)
    .replace(".", ",");
}
function wrap(text) {
  if (text.length <= 42) return text;
  const positions = Array.from({ length: 43 }, (_, i) => i).filter(
    (i) => text[i] === " " && text.length - i - 1 <= 42,
  );
  assert(positions.length, "Rewrite subtitle into two lines: " + text);
  const i = positions.sort(
    (a, b) => Math.abs(text.length / 2 - a) - Math.abs(text.length / 2 - b),
  )[0];
  return text.slice(0, i) + "\n" + text.slice(i + 1);
}
export function subtitles(speech) {
  return (
    [
      ...speech,
      { start: 25.95, end: 27.55, text: "Explore more with " + brand + "," },
      {
        start: 27.55,
        end: 29.75,
        text: "the learning platform for curious kids.",
      },
    ]
      .map(({ start, end, text }, i) =>
        [i + 1, timestamp(start) + " --> " + timestamp(end), wrap(text)].join(
          "\n",
        ),
      )
      .join("\n\n") + "\n"
  );
}

export function postText({ hook, body, topicTag }) {
  const copy = hook + "\n\n" + body + "\n\n#" + brand + " #" + topicTag;
  assert(
    copy.length <= 260,
    "Shorten the post to 260 characters including hashtags",
  );
  assert(
    !/\b(?:zavi|zavvi|zawve+)\b/i.test(hook + " " + body + " " + topicTag),
    "Keep the brand in the automatic hashtag only",
  );
  assert(
    !/\[|\]|\{|\}|100,?000\+ impressions|guaranteed viral|like and subscribe/i.test(
      copy,
    ),
    "Replace placeholders or unsupported engagement claims",
  );
  assert(
    hook.toLowerCase() !== body.toLowerCase(),
    "Write a distinct supporting thought",
  );
  return copy + "\n";
}
