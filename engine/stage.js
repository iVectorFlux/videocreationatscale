// A scene describes teaching intent. Only this renderer controls type, motion and palette.
const canvas = document.querySelector("canvas"),
  ctx = canvas.getContext("2d", { alpha: false });
const ink = "#181719",
  paper = "#FCF9F4",
  orange = "#FF641B",
  blue = "#233BFA",
  gold = "#FFC600",
  tint = "#DDE4FF";
const clamp = (v) => Math.max(0, Math.min(1, v)),
  smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
const foil = makeFoil(ctx);
function line(points, color = ink, width = 6) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}
function circle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
function label(text, x, y, size, width, color = ink, weight = 520, min = 46) {
  const set = () => {
    ctx.font = weight + " " + size + "px Geist";
    ctx.letterSpacing = (size >= 90 ? -0.033 : -0.015) * size + "px";
  };
  set();
  while (ctx.measureText(text).width > width && size > min) {
    size--;
    set();
  }
  if (ctx.measureText(text).width > width + 0.5)
    throw Error("Reword long label: " + text);
  ctx.textAlign = "center";
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
function arrow(x, y, dx, dy, color) {
  const theta = Math.atan2(dy, dx),
    end = [x + dx, y + dy];
  line([[x, y], end], color, 8);
  for (const d of [-0.68, 0.68])
    line(
      [
        end,
        [end[0] - 22 * Math.cos(theta + d), end[1] - 22 * Math.sin(theta + d)],
      ],
      color,
      8,
    );
}
const component = {
  apples({ from, to, count }, u) {
    // The leftmost fruit stays put as each added or given-away apple travels.
    const total = Math.max(from, to),
      changed = Math.abs(from - to);
    const places = (n) =>
      Array.from(
        { length: n },
        (_, i) => (i - (n - 1) / 2) * Math.min(176, 690 / Math.max(1, n - 1)),
      );
    const a = places(from),
      b = places(to);
    const shift = smooth((u - 0.62) / 0.28);
    line(
      [
        [-356, 110],
        [356, 110],
      ],
      ink,
      8,
    );
    for (let i = 0; i < total; i++) {
      const join = i >= from,
        leave = i >= to;
      const step = join ? i - from : from - 1 - i;
      const progress = smooth((u / 0.66) * changed - step);
      const x = join
        ? b[i]
        : leave
          ? a[i]
          : a[i] + (b[i] - a[i]) * (to > from ? smooth(u * 5) : shift);
      const size = Math.min(1, 5.45 / total);
      const k = join ? progress : leave ? 1 - progress : 1;
      if (!k) continue;
      ctx.save();
      ctx.translate(x + (1 - k) * 100, 110 - 64 * size - (1 - k) * 310);
      ctx.scale(size * k, size * k);
      ctx.rotate((1 - k) * 0.42);
      line(
        [
          [0, -37],
          [7, -88],
        ],
        ink,
        9,
      );
      ctx.fillStyle = "#208663";
      ctx.beginPath();
      ctx.ellipse(-19, -83, 0.34 * 64, 12, 0.45, 0, 2 * Math.PI);
      ctx.fill();
      ctx.fillStyle = orange;
      ctx.beginPath();
      ctx.moveTo(0, -45);
      ctx.bezierCurveTo(82, -85, 77, 48, 26, 63);
      ctx.bezierCurveTo(8, 69, 9, 59, 0, 59);
      ctx.bezierCurveTo(-10, 59, -10, 69, -26, 63);
      ctx.bezierCurveTo(-77, 48, -82, -85, 0, -45);
      ctx.fill();
      line(
        [
          [-39, -11],
          [-33, -23],
        ],
        paper,
        8,
      );
      ctx.restore();
      if (count && i < to && u * 1.3 * to >= i)
        label(String(i + 1), x, 220, 70, 95, blue, 620);
    }
  },
  bars({ items, unit = "" }, u) {
    const peak = Math.max(...items.map((a) => a.value));
    items.forEach(({ value, label: text }, i) => {
      const y = -(items.length - 1) * 69 + i * 138,
        p = smooth(u * 2.2 - i * 0.16);
      label(text, -225, y + 15, 51, 257);
      line(
        [
          [-60, y],
          [205, y],
        ],
        tint,
        38,
      );
      if (value * p)
        line(
          [
            [-60, y],
            [-60 + (265 * p * value) / peak, y],
          ],
          i === 0 ? orange : blue,
          38,
        );
      label(String(value) + unit, 301, y + 15, 50, 144);
    });
  },
  fraction({ parts, filled }, u) {
    for (let i = 0; i < parts; i++) {
      const a = (i * 2 * Math.PI) / parts - Math.PI / 2,
        b = a + (2 * Math.PI) / parts;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 283, a, b);
      ctx.closePath();
      ctx.fillStyle =
        i < filled && i < Math.ceil(u * filled * 1.5) ? blue : tint;
      ctx.fill();
      ctx.strokeStyle = paper;
      ctx.lineWidth = 8;
      ctx.stroke();
    }
  },
  grid({ rows, columns, filled }, u) {
    const step = Math.min(116, 650 / columns, 570 / rows);
    for (let i = 0; i < rows * columns; i++) {
      const x = ((i % columns) - (columns - 1) / 2) * step,
        y = (Math.floor(i / columns) - (rows - 1) / 2) * step;
      const k = smooth((u * 1.5 - i / (rows * columns)) * 4);
      circle(x, y, 0.39 * step, tint);
      if (i < filled) circle(x, y, 0.39 * step * k, blue);
    }
  },
  graph({ values, x, y }, u) {
    const high = Math.max(...values, 0),
      low = Math.min(...values, 0),
      dy = (v) => 190 - ((v - low) / (high - low)) * 380;
    const pts = values.map((v, i) => [
      -296 + (592 * i) / (values.length - 1),
      dy(v),
    ]);
    label(y, 0, -262, 50, 660);
    label(x, 0, 295, 50, 660);
    line(
      [
        [-296, -210],
        [-296, 210],
      ],
      ink,
      5,
    );
    line(
      [
        [-308, dy(0)],
        [316, dy(0)],
      ],
      ink,
      5,
    );
    const f = clamp(u * 1.3) * (pts.length - 1),
      n = Math.min(pts.length - 2, Math.floor(f));
    const tip = pts[n].map((v, i) => v + (pts[n + 1][i] - v) * (f - n));
    line([...pts.slice(0, n + 1), tip], blue, 10);
    for (const [x, y] of pts.slice(0, n + 1)) circle(x, y, 11, blue);
    circle(...tip, 20, orange);
  },
  process({ steps }, u) {
    steps.forEach((text, i) => {
      const y = (i - (steps.length - 1) / 2) * 175;
      const active = smooth(5 * (1.3 * u - i / steps.length));
      if (i) arrow(0, y - 127, 0, 59, active > 0.5 ? orange : tint);
      label(
        text,
        0,
        y + 23,
        71,
        660,
        active > 0.5 ? blue : ink,
        active > 0.5 ? 650 : 520,
      );
    });
  },
  words({ words, focus }, u) {
    words.forEach((word, i) => {
      const y = (i - (words.length - 1) / 2) * 146,
        k = i + 1 === focus ? smooth(2.3 * u) : 0;
      label(
        word,
        0,
        y + 33,
        94 + Math.round(k * 25),
        700,
        k > 0.5 ? blue : ink,
        k > 0.5 ? 650 : 520,
        65,
      );
      if (k > 0)
        line(
          [
            [-125 * k, y + 60],
            [125 * k, y + 60],
          ],
          orange,
          10,
        );
    });
  },
  projectile({ speed, angle, gravity }, u) {
    // Equal horizontal and vertical scale, no air resistance. Playback is normalised to range.
    const a = (angle * Math.PI) / 180,
      vx = speed * Math.cos(a),
      vy = speed * Math.sin(a),
      T = (2 * vy) / gravity;
    const scale = Math.min(648 / (vx * T), 420 / (vy ** 2 / (2 * gravity)));
    const position = (t) => [
      scale * vx * (t - T / 2),
      174 - scale * (vy * t - (gravity * t * t) / 2),
    ];
    line(
      [
        [-358, 198],
        [358, 198],
      ],
      ink,
    );
    const time = clamp(u * 1.24) * T;
    line(
      Array.from({ length: 91 }, (_, i) => position((i * time) / 90)),
      blue,
      8,
    );
    circle(...position(time), 24, orange);
    label("Range  " + Number((vx * T).toPrecision(3)) + " m", 0, 290, 50, 650);
  },
  pendulum({ length, gravity }, u, seconds) {
    // Small-angle solution, in real seconds. One metre is scaled to fit each demonstration.
    const theta = 0.18 * Math.cos(Math.sqrt(gravity / length) * seconds);
    const x = 510 * Math.sin(theta),
      y = 510 * Math.cos(theta) - 232;
    line(
      [
        [-185, -245],
        [185, -245],
      ],
      ink,
      18,
    );
    line(
      [
        [0, -232],
        [0, 285],
      ],
      tint,
      5,
    );
    line(
      [
        [0, -232],
        [x, y],
      ],
      ink,
      8,
    );
    circle(0, -232, 15, ink);
    circle(x, y, 42, orange);
  },
};
function frame(spec, index) {
  const t = index / 30,
    i = spec.scenes.findLastIndex((s) => s.at <= t),
    scene = spec.scenes[i];
  const seconds = t - scene.at,
    duration = (spec.scenes[i + 1]?.at ?? 25.2) - scene.at,
    u = seconds / duration;
  ctx.setTransform(canvas.width / 1080, 0, 0, canvas.width / 1080, 0, 0);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.save();
  const exit = smooth((25.16 - t) / 0.36),
    entry = i ? smooth(seconds / 0.22) : 1;
  ctx.globalAlpha = exit;
  if (scene.visual.kind === "foil") foil(t);
  else {
    ctx.save();
    ctx.translate(520, 943);
    const camera = {
      fixed: 1,
      push: 0.94 + 0.12 * smooth(u),
      pull: 1.06 - 0.12 * smooth(u),
    }[scene.camera ?? "fixed"];
    ctx.scale(camera, camera);
    if (scene.visual.kind !== "apples") ctx.globalAlpha *= entry;
    component[scene.visual.kind](scene.visual, u, seconds);
    ctx.restore();
  }
  ctx.globalAlpha = entry * exit;
  const count = scene.heading.length;
  scene.heading.forEach((text, j) => {
    const emphasis = j === count - 1;
    label(
      text,
      520,
      410 + 132 * (j - (count - 1) / 2) + 25 * (1 - entry),
      emphasis ? 128 : 106,
      840,
      emphasis ? orange : ink,
      emphasis ? 650 : 520,
      69,
    );
  });
  const isFoil = scene.visual.kind === "foil";
  if (scene.equation)
    label(scene.equation, 520, isFoil ? 647 : 1401, 110, 820, blue, 620, 74);
  if (scene.note)
    label(scene.note, 520, isFoil ? 727 : 1490, 53, 826, ink, 520);
  ctx.restore();
}
