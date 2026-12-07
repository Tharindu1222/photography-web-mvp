"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from "three";
import { CAMERA_PATH, type Frame } from "./layout";
import { heroState } from "./heroState";

const smoothstep = (a: number, b: number, x: number) => {
  const t = MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Map scroll progress to the curve parameter so each keyframe lands at its own progress. */
function curveT(p: number) {
  const n = CAMERA_PATH.length - 1;
  for (let i = 0; i < n; i++) {
    const a = CAMERA_PATH[i].p;
    const b = CAMERA_PATH[i + 1].p;
    if (p <= b) {
      const local = (p - a) / (b - a);
      // Ease within each segment so the camera settles on keyframes instead of snapping.
      const eased = local * local * (3 - 2 * local);
      return (i + MathUtils.lerp(local, eased, 0.5)) / n;
    }
  }
  return 1;
}

type Props = { frame: Frame };

/**
 * Drives the camera from three inputs: the scroll journey (damped), a damped pointer
 * parallax that translates the camera without rotating it (near layers move more than
 * far ones purely from perspective), and the sideways framing used on narrow screens.
 */
export default function CameraRig({ frame }: Props) {
  const curves = useMemo(
    () => ({
      pos: new CatmullRomCurve3(CAMERA_PATH.map((k) => new Vector3(...k.pos)), false, "centripetal"),
      look: new CatmullRomCurve3(CAMERA_PATH.map((k) => new Vector3(...k.look)), false, "centripetal"),
    }),
    [],
  );
  const smooth = useRef({ p: 0, mx: 0, my: 0 });
  const tmp = useRef({ pos: new Vector3(), look: new Vector3() });

  useFrame((state, delta) => {
    const camera = state.camera as PerspectiveCamera;
    if (Math.abs(camera.fov - frame.fov) > 0.01) {
      camera.fov = frame.fov;
      camera.updateProjectionMatrix();
    }

    const s = smooth.current;
    const dt = Math.min(delta, 0.05);
    s.p = MathUtils.damp(s.p, heroState.progress, 4, dt);
    const mxTarget = heroState.pointerEnabled ? heroState.pointerX : 0;
    const myTarget = heroState.pointerEnabled ? heroState.pointerY : 0;
    s.mx = MathUtils.damp(s.mx, mxTarget, 2.4, dt);
    s.my = MathUtils.damp(s.my, myTarget, 2.4, dt);
    heroState.smoothProgress = s.p;

    const { pos, look } = tmp.current;
    const t = curveT(s.p);
    curves.pos.getPoint(t, pos);
    curves.look.getPoint(t, look);

    const framing = frame.baseX * (1 - smoothstep(0.2, 0.75, s.p));
    const parallax = (1 - 0.75 * s.p) * (frame.narrow ? 0.5 : 1);
    const idle = Math.sin(state.clock.elapsedTime * 0.25) * 0.03;
    const dx = framing + s.mx * 0.45 * parallax + idle;
    const dy = -s.my * 0.18 * parallax + Math.sin(state.clock.elapsedTime * 0.31) * 0.012;

    pos.x += dx;
    pos.y += dy;
    look.x += dx;
    look.y += dy;
    camera.position.copy(pos);
    camera.lookAt(look);
  });

  return null;
}
