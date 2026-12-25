import e from "./episode.json";
import {
  type C,
  planet,
  particles,
  dot,
  glow,
  gold,
  white,
  ease,
  tau,
} from "./space";
export const fps = 60;
const captions = e.captions as [number, number, string][];
export function draw(c: C, t: number, world: ReturnType<typeof planet>) {
  const s = e.scenes.filter((s) => t >= s.at).at(-1)!,
    u = t - s.at;
  function type(
    str: string,
    y: number,
    size: number,
    color = white,
    x = 540,
    align: CanvasTextAlign = "center",
    track = 0,
  ) {
    c.fillStyle = color;
    c.font = size + "px Motion";
    c.textAlign = align;
    c.letterSpacing = track + "px";
    c.fillText(str, x, y);
    c.letterSpacing = "0px";
  }
  function kinetic(
    str: string,
    y: number,
    size: number,
    start: number,
    color = white,
  ) {
    const k = ease((u - start) / 0.52);
    c.save();
    c.globalAlpha *= k;
    type(str, y + 42 * (1 - k), size, color);
    c.restore();
  }
  function line(points: number[], color = gold, w = 2) {
    c.beginPath();
    for (let j = 0; j < points.length; j += 2)
      c.lineTo(points[j], points[j + 1]);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function metric(label: string, value: number, y: number, progress: number) {
    type(label, y, 29, gold, 540, "center", 7);
    type(String(Math.round(value * progress)), y + 221, 240);
    type(e.units, y + 294, 32, white, 540, "center", 8);
  }
  function path(
    x: number,
    y: number,
    a: number,
    b: number,
    from: number,
    to: number,
    col: string,
    w = 2,
  ) {
    c.beginPath();
    c.ellipse(x, y, a, b, 0, from, to);
    c.strokeStyle = col;
    c.lineWidth = w;
    c.stroke();
  }
  function sun(x: number, y: number, r: number) {
    for (const [scale, color] of [
      [4, "#fb772335"],
      [2.3, "#ff932485"],
      [1.3, "#ffb433cc"],
    ] as const)
      glow(c, x, y, r * scale, color);
    dot(c, x, y, r, "#ffbe57");
    glow(c, x, y, r, "#fffadaff");
  }
  c.fillStyle = "#0C1020";
  c.fillRect(0, 0, 1080, 1920);
  glow(c, 230 + 230 * Math.sin(0.2 * t), 680, 1140, "#24365c98");
  particles(c, t);
  const cut = Math.min(...e.scenes.slice(1).map((a) => Math.abs(a.at - t)));
  c.save();
  c.translate(540, 800);
  const zoom = 1 + 0.105 * ease(1 - cut / 0.48);
  c.scale(zoom, zoom);
  c.translate(-540, -800);
  if (s.shot === "hero") {
    const k = ease(t / 4.65);
    world(
      c,
      755 - 210 * k,
      1480 - 239 * k,
      s.radius - 233 * k,
      1.8 + 0.135 * t,
      0.22 - 0.26 * k,
    );
    type(s.labels[0], 374, 112);
    kinetic(s.labels[1], 495, 105, 1.27);
    kinetic(s.labels[2], 639, 150, 2.25, gold);
  } else if (s.shot === "axis" || s.shot === "sidereal") {
    const second = s.shot === "sidereal",
      p = second ? ease(u / 3.65) : ease((u - 0.22) / 6.68);
    const r = s.radius + 22 * Math.sin(u * 0.6),
      y = 715;
    c.save();
    c.translate(540, y);
    c.rotate(-0.118);
    c.setLineDash([12, 13]);
    line([0, -r - 103, 0, r + 105], "#ffe3ac99");
    c.setLineDash([]);
    const a = r + 94,
      b = r * 0.36;
    path(0, 0, a, b, Math.PI, tau, "#f4c45faa", 3);
    world(c, 0, 0, r, 2.5 + p * tau, 0.1);
    path(0, 0, a, b, 0, Math.PI, "#ffe7acb0", 3);
    const angle = Math.PI * (1 - p);
    if (p > 0) path(0, 0, a, b, angle, Math.PI, gold, 6);
    const x = a * Math.cos(angle),
      v = b * Math.sin(angle);
    glow(c, x, v, 47, "#ffb732bd");
    dot(c, x, v, 10);
    line([a - 16, 22, a, 0, a + 13, 23], gold, 5);
    c.restore();
    if (second) metric(s.labels[0], e.rotation, 1218, 1);
    else if (u < 3.84) {
      kinetic(s.labels[1], 1300, 95, 0);
      kinetic(s.labels[2], 1388, 53, 0.94, gold);
    } else metric(s.labels[0], e.rotation, 1218, ease((u - 3.84) / 2.5));
  } else if (s.shot === "orbit") {
    const p = ease(u / 5.16),
      a = 414,
      b = 260 + 17 * u,
      q = -Math.PI / 2 + tau * p;
    c.save();
    c.translate(540, 730);
    c.rotate(-0.32 + u * 0.036);
    for (let i = 1; i <= 3; i++)
      path(0, 0, a * i * 0.5, b * i * 0.5, 0, tau, "#ffe9c22f");
    path(0, 0, a, b, -Math.PI / 2, q, gold, 5);
    for (let i = 0; i < 80; i++)
      dot(
        c,
        a * Math.sin((i * tau) / 80),
        -b * Math.cos((i * tau) / 80),
        i % 10 ? 2 : 5,
        white,
      );
    sun(0, 0, 109 + 4 * Math.sin(3 * u));
    world(
      c,
      a * Math.cos(q),
      b * Math.sin(q),
      s.radius + 16 * Math.sin(q),
      t * 0.28,
      q + Math.PI / 4,
    );
    c.restore();
    metric(s.labels[0], e.orbit, 1218, ease(u / 4.35));
  } else if (s.shot === "compare") {
    world(c, 540, 648, s.radius + u * 11, 0.42 + 0.14 * t, 0.46);
    const p = ease((u + 0.25) / 2.55);
    [e.orbit, e.rotation].forEach((n, i) => {
      const y = 1180 + 235 * i,
        col = i ? gold : white,
        end = 115 + 850 * Math.min(n / e.rotation, p);
      type(i ? s.labels[1] : s.labels[0], y, 58, col, 115, "left");
      type(n + " " + e.shortUnit, y, 58, col, 965, "right");
      line([115, y + 58, 965, y + 58], "#ffffff22", 13);
      line([115, y + 58, end, y + 58], col, 13);
      dot(c, end, y + 58, 10, col);
    });
  } else {
    const k = ease(u / 6),
      y = 1840 - 115 * k;
    sun(462, y - s.radius + 90 - 171 * k, 84);
    world(c, 540, y, s.radius, 1.15 + u * 0.07, 0.75);
    glow(c, 462, y - s.radius, 475, "#ffa13399");
    glow(c, 462, y - s.radius, 108, "#fffde5fa");
    metric(s.labels[0], e.solar, 249, ease((u - 1.3) / 2.27));
  }
  c.restore();
  const fade = c.createLinearGradient(0, 1480, 0, 1920);
  fade.addColorStop(0, "#0c102000");
  fade.addColorStop(0.48, "#0c1020ec");
  fade.addColorStop(1, "#0c1020");
  c.fillStyle = fade;
  c.fillRect(0, 1480, 1080, 440);
  const cue = captions.find(([a, b]) => t >= a && t < b);
  if (cue) {
    const k = ease((t - cue[0]) / 0.14);
    c.globalAlpha = 0.45 + 0.55 * k;
    type(cue[2], 1685 + 12 * (1 - k), 51);
    c.globalAlpha = 1;
  }
  if (cut < 0.3)
    glow(
      c,
      130 + 680 * cut,
      690,
      1580,
      "#ffb75b" +
        Math.round(99 * ease(1 - cut / 0.3))
          .toString(16)
          .padStart(2, "0"),
    );
  type(e.brand, 154, 42, white, 85, "left");
  line([248, 141, 320, 141], gold, 3);
  type(e.subject, 154, 28, gold, 996, "right", 7);
  line([86, 1805, 994, 1805], "#ffffff26", 3);
  line([86, 1805, 86 + (908 * t) / e.seconds, 1805], gold, 4);
  c.globalAlpha = ease((t - e.seconds + 0.65) / 0.6);
  c.fillStyle = "#0C1020";
  c.fillRect(0, 0, 1080, 1920);
  c.globalAlpha = 1;
}
