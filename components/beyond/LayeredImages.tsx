"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, MathUtils, type ShaderMaterial, type Texture } from "three";
import { LAYERS, PORTAL_OPENING, SKY, skyPlacement, type Frame, type LayerPlacement } from "./layout";
import { heroState } from "./heroState";
import { glowFragment, layerFragment, planeVertex, skyFragment } from "./shaders";

type IntroKey = keyof typeof heroState.intro;

function Sky({ texture, frame }: { texture: Texture; frame: Frame }) {
  const material = useRef<ShaderMaterial>(null);
  const place = useMemo(() => skyPlacement(frame), [frame]);
  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uTime: { value: 0 },
      uIntro: { value: 0 },
      uHorizon: { value: 1 - SKY.horizonRow },
      uSun: { value: [SKY.sunU, 1 - SKY.sunRow] },
    }),
    [texture],
  );

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uIntro.value = heroState.intro.sky;
  });

  return (
    <mesh position={[place.x, place.y, place.z]} renderOrder={0}>
      <planeGeometry args={[place.w, place.h]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={planeVertex}
        fragmentShader={skyFragment}
        depthWrite={false}
      />
    </mesh>
  );
}

type CutoutProps = {
  texture: Texture;
  placement: LayerPlacement;
  introKey: IntroKey;
  renderOrder: number;
  wind?: boolean;
  writeDepth?: boolean;
};

function Cutout({ texture, placement, introKey, renderOrder, wind = false, writeDepth = true }: CutoutProps) {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uMap: { value: texture },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uWaterline: { value: 1 - placement.anchor },
      uWind: { value: wind ? 1 : 0 },
    }),
    [texture, placement.anchor, wind],
  );

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uOpacity.value = heroState.intro[introKey];
  });

  return (
    <mesh position={[placement.x, placement.y, placement.z]} renderOrder={renderOrder}>
      <planeGeometry args={[placement.w, placement.h]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={planeVertex}
        fragmentShader={layerFragment}
        transparent
        depthWrite={writeDepth}
      />
    </mesh>
  );
}

/** Light inside the main portal; swells as the journey approaches it. */
function PortalGlow() {
  const material = useRef<ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uIntensity: { value: 0 }, uTime: { value: 0 } }), []);
  const o = PORTAL_OPENING;

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    const p = heroState.smoothProgress;
    const approach = MathUtils.smoothstep(p, 0.55, 0.95);
    const ambient = 0.14 + 0.05 * Math.sin(state.clock.elapsedTime * 0.6);
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uIntensity.value = (ambient + approach * 0.85) * heroState.intro.portal;
  });

  return (
    <mesh position={[o.x, o.y, o.z + 0.05]} renderOrder={5}>
      <planeGeometry args={[o.w * 2.2, o.h * 1.6]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={planeVertex}
        fragmentShader={glowFragment}
        transparent
        depthTest={false}
        depthWrite={false}
        blending={AdditiveBlending}
      />
    </mesh>
  );
}

type Props = {
  frame: Frame;
  textures: { sky: Texture; distant: Texture; portal: Texture; woman: Texture };
};

/** Back-to-front: sky, (water renders at order 1), distant portals, portal + glow, woman. */
export default function LayeredImages({ frame, textures }: Props) {
  return (
    <>
      <Sky texture={textures.sky} frame={frame} />
      <Cutout texture={textures.distant} placement={LAYERS.distant} introKey="distant" renderOrder={2} writeDepth={false} />
      <Cutout texture={textures.portal} placement={LAYERS.portal} introKey="portal" renderOrder={4} />
      <PortalGlow />
      <Cutout texture={textures.woman} placement={LAYERS.woman} introKey="woman" renderOrder={6} wind />
    </>
  );
}
