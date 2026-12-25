import assert from "node:assert/strict";
import { existsSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import e from "./episode.json";
import { fps } from "./movie";
const assets = [e.texture, e.narration, e.effectFile, "font.ttf"];
for (const file of assets)
  assert(existsSync("public/" + file), "Missing " + file);
assert.equal(e.scenes[0].at, 0);
const labelCount: Record<string, number> = {
  hero: 3,
  axis: 3,
  sidereal: 1,
  compare: 2,
  dawn: 1,
  orbit: 1,
};
for (const [i, s] of e.scenes.entries()) {
  assert(
    s.at > (e.scenes[i - 1]?.at ?? -1) && s.at < e.seconds,
    "Scene order at " + i,
  );
  assert(
    s.radius > 0 && s.labels.length === labelCount[s.shot],
    "Scene parameters at " + i,
  );
}
function timing(rows: number[][]) {
  let last = 0;
  for (const [start, end] of rows) {
    assert(
      last <= start && start < end && end <= e.seconds,
      "Invalid cue at " + start,
    );
    last = end;
  }
}
timing(e.captions.map(([a, b]) => [+a, +b]));
timing(e.transcript.map(({ start, end }) => [start, end]));
for (const time of e.effects) assert(time >= 0 && time < e.seconds);
if (process.argv.includes("--subtitles")) {
  const stamp = (t: number) =>
    new Date(Math.round(t * 1000))
      .toISOString()
      .slice(11, 23)
      .replace(".", ",");
  writeFileSync(
    "Venus.srt",
    e.transcript
      .map(({ start, end, text }, i) =>
        [i + 1, stamp(start) + " --> " + stamp(end), text, ""].join("\n"),
      )
      .join("\n"),
  );
}
if (process.argv.includes("--verify")) {
  const { streams } = JSON.parse(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_streams", "-of", "json", "Venus.mp4"],
      { encoding: "utf8" },
    ),
  );
  const v = streams.find(
    (s: { codec_type: string }) => s.codec_type === "video",
  );
  const a = streams.find(
    (s: { codec_type: string }) => s.codec_type === "audio",
  );
  assert.deepEqual(
    [
      v.width,
      v.height,
      v.avg_frame_rate,
      +v.nb_frames,
      v.codec_name,
      a.codec_name,
    ],
    [1080, 1920, fps + "/1", fps * e.seconds, "h264", "aac"],
  );
  assert(Math.abs(+a.duration - e.seconds) < 1 / fps);
  console.log(v.nb_frames, "frames,", a.duration, "seconds of audio");
}
