"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, Color, type ShaderMaterial } from "three";
import { heroState } from "./heroState";
import { particleFragment, particleVertex } from "./shaders";

const HEIGHT = 4.6;

/** Deterministic PRNG so the field is identical between renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Props = { count: number };

/** Soft golden motes drifting up through the space between the camera and the portals. */
export default function GoldenParticles({ count }: Props) {
  const material = useRef<ShaderMaterial>(null);
  const dpr = useThree((s) => s.viewport.dpr);

  const { positions, seeds, sizes } = useMemo(() => {
    const rand = mulberry32(20261204);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    const sizes = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = -9 + rand() * 21;
      positions[i * 3 + 1] = rand() * HEIGHT;
      positions[i * 3 + 2] = -34 + rand() * 32;
      seeds[i] = rand();
      sizes[i] = 0.8 + rand() * 1.4;
    }
    return { positions, seeds, sizes };
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: dpr },
      uHeight: { value: HEIGHT },
      uIntro: { value: 0 },
      uColor: { value: new Color("#ffd49a") },
    }),
    [dpr],
  );

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uIntro.value = heroState.intro.particles;
  });

  return (
    <points renderOrder={7} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
        <bufferAttribute attach="attributes-aSize" args={[sizes, 1]} />
      </bufferGeometry>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={particleVertex}
        fragmentShader={particleFragment}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </points>
  );
}
