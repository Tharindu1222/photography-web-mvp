"use client";

import { memo, Suspense, useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor, useTexture } from "@react-three/drei";
import { DefaultLoadingManager, MirroredRepeatWrapping, SRGBColorSpace, Texture } from "three";
import { ASSETS, BASE_FOV, CAMERA_Y, computeFrame } from "./layout";
import CameraRig from "./CameraRig";
import LayeredImages from "./LayeredImages";
import WaterSurface from "./WaterSurface";
import GoldenParticles from "./GoldenParticles";

let progressListener: ((value: number) => void) | null = null;
DefaultLoadingManager.onProgress = (_url, loaded, total) => {
  progressListener?.(total > 0 ? loaded / total : 0);
};

useTexture.preload(Object.values(ASSETS));

type WorldProps = { low: boolean; onReady: () => void };

function World({ low, onReady }: WorldProps) {
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const frame = useMemo(() => computeFrame(size.width / Math.max(size.height, 1)), [size.width, size.height]);

  // drei passes an array at runtime even for keyed input, so accept any shape.
  const configure = useCallback(
    (loaded: unknown) => {
      const list: Texture[] = Array.isArray(loaded)
        ? loaded
        : loaded instanceof Texture
          ? [loaded]
          : Object.values(loaded as Record<string, Texture>);
      const anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
      for (const tex of list) {
        tex.colorSpace = SRGBColorSpace;
        tex.anisotropy = anisotropy;
        // The water photo is sampled past its edges near the camera and at the sides.
        const src = (tex.image as { src?: string } | undefined)?.src ?? "";
        if (src.includes(ASSETS.water)) {
          tex.wrapS = MirroredRepeatWrapping;
          tex.wrapT = MirroredRepeatWrapping;
        }
        tex.needsUpdate = true;
      }
    },
    [gl],
  );
  const textures = useTexture(ASSETS, configure);

  const frames = useRef(0);
  useFrame(() => {
    // Signal after a couple of rendered frames so textures are uploaded before the reveal.
    if (frames.current > 2) return;
    frames.current += 1;
    if (frames.current === 2) onReady();
  });

  return (
    <>
      <CameraRig frame={frame} />
      <LayeredImages frame={frame} textures={textures} />
      <WaterSurface texture={textures.water} frame={frame} low={low} />
      <GoldenParticles count={low ? 90 : 260} />
    </>
  );
}

type Props = {
  low: boolean;
  active: boolean;
  onReady: () => void;
  onProgress: (value: number) => void;
};

/** WebGL canvas for the Beyond Reality hero. Loaded client-side only. */
function HeroScene({ low, active, onReady, onProgress }: Props) {
  const [dpr, setDpr] = useState(low ? 1.25 : 1.75);

  useLayoutEffect(() => {
    progressListener = onProgress;
    return () => {
      progressListener = null;
    };
  }, [onProgress]);

  return (
    <Canvas
      flat
      dpr={[1, dpr]}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: !low, alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ fov: BASE_FOV, near: 0.1, far: 400, position: [0, CAMERA_Y, 0] }}
      onCreated={({ gl }) => gl.setClearColor("#000000", 1)}
      aria-hidden
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} />
      <Suspense fallback={null}>
        <World low={low} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}

export default memo(HeroScene);
