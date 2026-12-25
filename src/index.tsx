import React, { useState, useLayoutEffect, Suspense } from "react";
import {
  AbsoluteFill,
  Audio,
  Composition,
  continueRender,
  delayRender,
  cancelRender,
  registerRoot,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useLoader } from "@react-three/fiber";
import { TextureLoader, SRGBColorSpace } from "three";
import { draw, fps } from "./movie";
import { planet } from "./space";
import e from "./episode.json";

const shot = { width: 1080, height: 1920 };
function Soundtrack() {
  return (
    <>
      <Audio src={staticFile(e.narration)} />
      {e.effects.map((at) => (
        <Sequence key={at} from={Math.round(at * fps)}>
          <Audio src={staticFile(e.effectFile)} volume={e.effectGain} />
        </Sequence>
      ))}
    </>
  );
}
const surface = () => document.createElement("canvas");
function Episode() {
  const frame = useCurrentFrame();
  const ref = React.useRef<HTMLCanvasElement>(null);
  const [world, setWorld] = useState<ReturnType<typeof planet>>();
  const [lock] = useState(() => delayRender("Preparing Venus map"));
  useLayoutEffect(() => {
    const img = new Image();
    img.src = staticFile(e.texture);
    const font = new FontFace("Motion", "url(" + staticFile("font.ttf") + ")");
    Promise.all([img.decode(), font.load()])
      .then(() => {
        document.fonts.add(font);
        const map = surface();
        map.width = 4096;
        map.height = 2048;
        const ctx = map.getContext("2d")!;
        ctx.drawImage(img, 0, 0);
        const shader = planet(
          surface(),
          ctx.getImageData(0, 0, 4096, 2048).data,
        );
        setWorld(() => shader);
      })
      .catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (world) {
      draw(ref.current!.getContext("2d")!, frame / fps, world);
      continueRender(lock);
    }
  }, [frame, world, lock]);
  return (
    <AbsoluteFill>
      <canvas {...shot} ref={ref} />
      <Soundtrack />
    </AbsoluteFill>
  );
}
// Additional R3F plate for shots requiring perspective geometry or a moving key light.
export function Globe({
  time,
  map,
  radius = 1,
}: {
  time: number;
  map: string;
  radius?: number;
}) {
  const texture = useLoader(TextureLoader, staticFile(map));
  texture.colorSpace = SRGBColorSpace;
  return (
    <mesh rotation={[0, -time * 0.19, -0.12]}>
      <sphereGeometry args={[radius, 144, 96]} />
      <meshStandardMaterial map={texture} roughness={1} />
    </mesh>
  );
}
function Plate() {
  const t = useCurrentFrame() / fps;
  return (
    <ThreeCanvas {...shot} camera={{ fov: 46, position: [0, 0, 4.8] }}>
      <color attach="background" args={["#0C1020"]} />
      <ambientLight intensity={0.11} />
      <directionalLight
        color="#fff1db"
        position={[-4, 3, 2 + Math.sin(t)]}
        intensity={4}
      />
      <Suspense fallback={null}>
        <Globe map={e.texture} time={t} radius={1 + 0.07 * Math.sin(t * 0.7)} />
      </Suspense>
    </ThreeCanvas>
  );
}
registerRoot(() => (
  <>
    <Composition
      {...shot}
      fps={fps}
      durationInFrames={fps * e.seconds}
      component={Episode}
      id="Venus"
    />
    <Composition
      {...shot}
      fps={fps}
      durationInFrames={fps * 8}
      component={Plate}
      id="GlobePlate"
    />
  </>
));
