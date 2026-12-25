import { createCanvas, loadImage, GlobalFonts } from "@napi-rs/canvas";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { writeFileSync } from "node:fs";
import { draw, fps } from "./movie";
import { planet, type C } from "./space";
import e from "./episode.json";
GlobalFonts.registerFromPath("public/font.ttf", "Motion");
const canvas = createCanvas(1080, 1920),
  ctx = canvas.getContext("2d");
const map = createCanvas(4096, 2048).getContext("2d");
map.drawImage(await loadImage("public/" + e.texture), 0, 0);
const world = planet(
  createCanvas(1, 1) as unknown as HTMLCanvasElement,
  map.getImageData(0, 0, 4096, 2048).data,
);
const paint = (t: number) => draw(ctx as unknown as C, t, world);
if (process.argv.length > 2) {
  for (const time of process.argv.slice(2)) {
    paint(+time);
    writeFileSync("/tmp/f" + time + ".jpg", canvas.toBuffer("image/jpeg", 93));
  }
} else {
  const mix =
    e.effects
      .map(
        (time, i) =>
          "[2:a]volume=" +
          e.effectGain +
          ",adelay=" +
          Math.round(time * 1000) +
          ":all=1[s" +
          i +
          "];",
      )
      .join("") +
    "[1:a]" +
    e.effects.map((_, i) => "[s" + i + "]").join("") +
    "amix=inputs=" +
    (1 + e.effects.length) +
    ":normalize=0,volume=22dB,alimiter=limit=0.79:level=false:latency=true,apad";
  const ff = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "rawvideo",
      "-pix_fmt",
      "rgba",
      "-s",
      "1080x1920",
      "-r",
      String(fps),
      "-i",
      "-",
      "-i",
      "public/" + e.narration,
      "-i",
      "public/" + e.effectFile,
      "-filter_complex",
      mix,
      "-t",
      String(e.seconds),
      "-c:v",
      "libx264",
      "-threads",
      "3",
      "-preset",
      "veryfast",
      "-crf",
      "15",
      "-pix_fmt",
      "yuv420p",
      "-c:a",
      "aac",
      "-b:a",
      "256k",
      "-metadata",
      "title=" + e.title,
      "-movflags",
      "+faststart",
      "Venus.mp4",
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  for (let i = 0; i < fps * e.seconds; i++) {
    paint(i / fps);
    if (!ff.stdin.write(Buffer.from(canvas.data())))
      await once(ff.stdin, "drain");
    if (!(i % 60)) console.log(i / fps, new Date());
  }
  ff.stdin.end();
  process.exitCode = (await once(ff, "close"))[0];
}
