import { Vector3, PerspectiveCamera, MathUtils } from "three";
export type C = CanvasRenderingContext2D;
export const gold = "#F4C45F",
  white = "#fff9ea",
  tau = 2 * Math.PI;
export const ease = (x: number) => MathUtils.smootherstep(x, 0, 1);
export function glow(c: C, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function dot(c: C, x: number, y: number, r: number, color = white) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
const rand = () => MathUtils.seededRandom();
MathUtils.seededRandom(53);
const stars = Array.from(
  { length: 1650 },
  () =>
    new Vector3(
      (rand() - 0.5) * 2300,
      (rand() - 0.5) * 3200,
      -500 - rand() * 1600,
    ),
);
export function particles(c: C, t: number) {
  const cam = new PerspectiveCamera(65, 1080 / 1920, 1, 4000);
  cam.position.set(65 * Math.sin(0.16 * t), 3 * t, 100 - 6 * t);
  cam.rotation.z = 0.004 * t;
  cam.updateMatrixWorld();
  const v = new Vector3();
  stars.forEach((s, i) => {
    v.copy(s).project(cam);
    if (Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return;
    const x = 540 * (1 + v.x),
      y = 960 * (1 - v.y);
    c.globalAlpha = 0.49 + 0.32 * Math.sin(i + t * 0.9);
    if (i % 38 === 0) glow(c, x, y, 18, "#b4caff80");
    dot(
      c,
      x,
      y,
      ((i % 38 === 0 ? 3 : 1.2) * 1000) / -s.z,
      i % 5 ? white : gold,
    );
  });
  c.globalAlpha = 1;
}
// Orthographic sphere shader. Cache longitude, latitude, diffuse and atmospheric scattering.
export function planet(
  buffer: HTMLCanvasElement,
  texture: Uint8ClampedArray,
  n = 1152,
) {
  buffer.width = buffer.height = n;
  const ctx = buffer.getContext("2d")!,
    im = ctx.createImageData(n, n),
    pixels = new Uint32Array(im.data.buffer);
  const uv = new Int32Array(n * n),
    light = new Uint8Array(n * n),
    rim = new Uint8Array(n * n);
  const lut = new Uint32Array(65536);
  for (let i = 0; i < 65536; i++) {
    const b = (i & 255) / 255,
      l = (i >> 8) / 255,
      k = Math.pow(b, 2.45) * l;
    lut[i] =
      Math.min(255, 9 + 435 * k + 31 * l) |
      (Math.min(255, 13 + 345 * k) << 8) |
      (Math.min(255, 29 + 226 * k - 14 * l) << 16) |
      0xff000000;
  }
  for (let j = 0; j < n * n; j++) {
    const x = (((j % n) + 0.5) * 2) / n - 1,
      y = ((Math.floor(j / n) + 0.5) * 2) / n - 1,
      z = Math.sqrt(1 - x * x - y * y);
    if (!z) continue;
    const d = -0.72 * x - 0.62 * y + 0.31 * z;
    uv[j] =
      4096 * Math.floor((0.5 + Math.asin(y) / Math.PI) * 2048) +
      Math.floor(2048 + (4096 * Math.atan2(x, z)) / tau);
    light[j] = 255 * Math.pow(Math.max(0, (d + 0.18) / 1.18), 0.68);
    rim[j] = Math.min(220, (15 + 205 * Math.max(0, d)) * Math.exp(-8 * z));
  }
  const tex = new Uint8Array(4096 * 2048);
  for (let i = 0; i < tex.length; i++) tex[i] = texture[i * 4 + 1];
  return (
    c: C,
    x: number,
    y: number,
    r: number,
    angle: number,
    tilt: number,
  ) => {
    const shift = 4096 * (((angle / tau) % 1) + 1),
      a = Math.floor(shift),
      f = shift - a;
    for (let j = 0; j < uv.length; j++) {
      const p = uv[j];
      if (!p) continue;
      const u = p + a,
        h = p & ~4095,
        b = tex[h + (u & 4095)],
        m = rim[j];
      let col =
        lut[
          (light[j] << 8) + Math.round(b + (tex[h + ((u + 1) & 4095)] - b) * f)
        ];
      if (m)
        col =
          0xff000000 |
          Math.min(255, (col & 255) + m) |
          (Math.min(255, ((col >> 8) & 255) + m) << 8) |
          (Math.min(255, ((col >> 16) & 255) + m) << 16);
      pixels[j] = col;
    }
    ctx.putImageData(im, 0, 0);
    c.save();
    c.translate(x, y);
    c.rotate(tilt);
    glow(c, -r * 0.47, -r * 0.43, r * 0.99, "#ffad5144");
    c.drawImage(buffer, -r, -r, 2 * r, 2 * r);
    c.restore();
  };
}
