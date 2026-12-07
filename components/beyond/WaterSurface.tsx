"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, type ShaderMaterial, type Texture } from "three";
import { CAMERA_Y, type Frame } from "./layout";
import { heroState } from "./heroState";
import { waterFragment, waterVertex } from "./shaders";

type Props = { texture: Texture; frame: Frame; low: boolean };

/** Horizontal water plane from just behind the camera out to the horizon haze. */
export default function WaterSurface({ texture, frame, low }: Props) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uCamY: { value: CAMERA_Y },
      uT: { value: frame.t },
      uAspect: { value: frame.aspect },
      uBaseX: { value: frame.baseX },
      uHaze: { value: new Color("#b9738e") },
    }),
    [texture, frame.t, frame.aspect, frame.baseX],
  );
  const defines = useMemo(() => (low ? { LOW_QUALITY: "" } : {}), [low]);

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uIntro.value = heroState.intro.water;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0, 2 - 135 / 2]} renderOrder={1}>
      <planeGeometry args={[420, 135]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        defines={defines}
        vertexShader={waterVertex}
        fragmentShader={waterFragment}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
