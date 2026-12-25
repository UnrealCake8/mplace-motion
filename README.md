# MPlace Motion

**A Day on Venus Is Longer Than Its Year** is a 32-second science short. The master is 1080 × 1920, 60 fps, H.264 with stereo AAC. The sound mix contains a single narrator and a restrained click and flyby effect. There is no music.

## Render

Use Node 24, npm and FFmpeg with libx264. Install FFprobe alongside FFmpeg. The Remotion preview uses Chrome.

```sh
npm ci
npm test
npm start
```

Open **Venus** in Remotion Studio to scrub the timeline. **GlobePlate** is an independent eight-second React Three Fiber composition for perspective shots.

| Command | Result |
| --- | --- |
| npm run render | Rebuilds Venus.mp4 in the project root using the native Canvas renderer and FFmpeg. Overwrites an existing master. |
| npm run render -- 3 11 16 21 30 | Writes JPEG proof frames at those seconds to /tmp on Linux or macOS. |
| npm run browser | Renders the Remotion composition to out/Venus.mp4 using Chromium. |
| npm run subtitles | Updates Venus.srt from the narration transcript. |
| npm run verify | Checks the native master's streams, frame rate, frame count and duration. |

Both video paths call the same frame function. The native path uses Skia in Node to avoid browser screenshot overhead. The native master applies 22 dB of gain and a peak limiter for these quiet stems. Recheck loudness if changing the recordings. Studio and the browser export use the unmastered mix. Chromium and Skia may differ slightly in text rendering and antialiasing. The separate WebGL plate can be rendered with `npx remotion render src/index.tsx GlobePlate out/globe.mp4 --gl=swangle`.

## Make another episode

1. Save a copy of src/episode.json. Edit the active file, including title, subject, units, numeric values, texture and shot list. All cue times use seconds from the beginning. A scene lasts until the next scene or the end. Keep scenes sorted with the first at zero.
2. Use the same voice_id and performance direction for new narration. Generate a dry take from transcript, then point narration to its WAV in public. The renderer plays recorded audio. Editing text alone will not change the spoken take. Set captions to the recorded phrase boundaries. The opening uses the kinetic title in place of a duplicate subtitle.
3. Set effects to a list of playback times for effectFile, with effectGain as linear gain. Match volume to the voice and check peaks when replacing sounds.
4. Supply a 4096 × 2048 equirectangular cloud texture. The CPU shader uses its green channel as density and maps it to warm atmospheric colors. Adjust the lookup table in src/space.ts for a different palette.
5. Preview the important frames and run npm test before rendering. Regenerate subtitles, verify the master and listen through the final mix.

### Scene vocabulary

| Shot | Labels in order | Action |
| --- | --- | --- |
| hero | Three title lines | Pull back from the limb |
| axis | Metric, explanation, reference frame | Track spin against the stars |
| orbit | Metric | Trace the orbit and count up |
| compare | Orbital and rotation labels | Advance equal-scale bars to their respective endpoints |
| sidereal | Metric | Return to the rotation axis |
| dawn | Metric | Reveal the Sun over the horizon |

Each shot accepts a radius in pixels. Scene choreography and typography are in src/movie.ts. The current timings and framing are tuned to this script. Adjust local reveal times when changing speech cadence or shot lengths. The reusable sphere shader, particles and perspective camera are in src/space.ts. The React components, HTML Canvas adapter, audio sequences and optional mesh are in src/index.tsx. The CLI encoder is in src/render.ts. Adding a new shot type requires a drawing branch and a label count in src/check.ts.

## Science and credits

Venus rotates once relative to distant stars in about 243 Earth days and orbits the Sun in about 225. Its retrograde rotation makes the mean solar day about 117 Earth days. The orbital geometry, lighting, speeds and planet sizes are illustrative. Cloud motion is used to visualize rotation. The atmosphere itself moves faster than the solid planet.

- [NASA Venus facts](https://science.nasa.gov/venus/facts/)
- [Solar System Scope](https://www.solarsystemscope.com/textures/) supplied the 4K Venus atmosphere map under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Projected, recolored and relit for the episode. Retain attribution when distributing.
- [Manrope](https://github.com/google/fonts/tree/main/ofl/manrope) is included as a static weight 650 instance. See public/OFL.txt.
- Voice and sound effect generated with OpenAI Sound. The episode file records the selected catalog voice for future takes.
- Check [Remotion licensing](https://www.remotion.dev/license) for your intended use.
