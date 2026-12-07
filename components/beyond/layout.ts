/**
 * Scene composition for the "Beyond Reality" hero.
 *
 * All five artworks share one 1672×941 canvas. The cut-out layers are placed as planes
 * standing on the water (y = 0), using anchors measured from their alpha channels:
 * `anchor` is the row (fraction from the top of the canvas) where the subject meets the
 * water; everything below it is the baked reflection. Placement is solved from where each
 * subject should appear on screen for the reference 16:9 camera, so the layers line up
 * like the original painting at rest and separate naturally once the camera moves.
 */

export const ASSETS = {
  sky: "/images/beyond/starry_sunset_cloudscape.webp",
  water: "/images/beyond/dreamy_sunset_reflections_on_water.webp",
  distant: "/images/beyond/distant_portals_in_reflective_water.webp",
  portal: "/images/beyond/surreal_violet_portal_stairway.webp",
  woman: "/images/beyond/windblown_sunset_gown_by_water.webp",
} as const;

export const IMAGE_ASPECT = 1672 / 941;

/** Camera eye height above the water; looking level puts the horizon at mid-screen. */
export const CAMERA_Y = 1.835;
export const BASE_FOV = 32;
const T0 = Math.tan(((BASE_FOV / 2) * Math.PI) / 180);
const REF_ASPECT = 16 / 9;
/** Below this aspect the camera widens its vertical FOV to keep the horizontal framing. */
const NARROW_ASPECT = 1.2;

/** Sky image: horizon row (from top) and sun position (u, row from top). */
export const SKY = { horizonRow: 0.57, sunU: 0.84, sunRow: 0.556, depth: 120 };
/** Screen x (reference framing) where the sun and its water reflection line up. */
const SUN_SCREEN_X = 0.87;

export type Frame = {
  aspect: number;
  /** tan(vertical fov / 2) */
  t: number;
  fov: number;
  /** Sideways framing offset that keeps the woman and portal in view on narrow screens. */
  baseX: number;
  narrow: boolean;
};

export function computeFrame(aspect: number): Frame {
  const safe = Math.max(0.3, Math.min(aspect, 4));
  const t = safe < NARROW_ASPECT ? (T0 * NARROW_ASPECT) / safe : T0;
  const fov = (2 * Math.atan(t) * 180) / Math.PI;

  // Visible share of the reference frame's width; shift right so the portal stays in view.
  const coverage = Math.min(1, (t * safe) / (T0 * REF_ASPECT));
  const shift = Math.max(0, 0.92 - coverage / 2 - 0.5);
  const baseX = shift * 2 * T0 * 16 * REF_ASPECT;

  return { aspect: safe, t, fov, baseX, narrow: safe < 1 };
}

export type LayerPlacement = {
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  /** Waterline row from the top of the canvas. */
  anchor: number;
};

/**
 * Solve a cut-out plane so its subject (between `top` and `anchor` rows, centred at
 * `centerU`) appears `screenHeight` tall with its centre at `screenX` from the reference
 * camera, standing on the water at `depth`.
 */
function place(opts: {
  depth: number;
  screenX: number;
  screenHeight: number;
  centerU: number;
  top: number;
  anchor: number;
}): LayerPlacement {
  const halfH = T0 * opts.depth;
  const halfW = halfH * REF_ASPECT;
  const subjectH = opts.screenHeight * 2 * halfH;
  const h = subjectH / (opts.anchor - opts.top);
  const w = h * IMAGE_ASPECT;
  return {
    x: (opts.screenX - 0.5) * 2 * halfW - (opts.centerU - 0.5) * w,
    y: (opts.anchor - 0.5) * h,
    z: -opts.depth,
    w,
    h,
    anchor: opts.anchor,
  };
}

export const LAYERS = {
  distant: place({ depth: 60, screenX: 0.45, screenHeight: 0.23, centerU: 0.504, top: 0.349, anchor: 0.628 }),
  portal: place({ depth: 16, screenX: 0.74, screenHeight: 0.58, centerU: 0.49, top: 0.011, anchor: 0.865 }),
  woman: place({ depth: 8, screenX: 0.57, screenHeight: 0.72, centerU: 0.44, top: 0.017, anchor: 0.946 }),
};

/** Inner opening of the large front frame (canvas fractions, measured). */
const OPENING_UV = { u0: 0.43, u1: 0.6, row0: 0.13, row1: 0.64 };

export const PORTAL_OPENING = (() => {
  const p = LAYERS.portal;
  const cu = (OPENING_UV.u0 + OPENING_UV.u1) / 2;
  const crow = (OPENING_UV.row0 + OPENING_UV.row1) / 2;
  return {
    x: p.x + (cu - 0.5) * p.w,
    y: p.y + (0.5 - crow) * p.h,
    z: p.z,
    w: (OPENING_UV.u1 - OPENING_UV.u0) * p.w,
    h: (OPENING_UV.row1 - OPENING_UV.row0) * p.h,
  };
})();

/** Sky plane sized to cover the view (plus parallax and journey margins) at any aspect. */
export function skyPlacement(frame: Frame) {
  const d = SKY.depth;
  const halfH = frame.t * d;
  const halfW = halfH * frame.aspect;
  const w = Math.max(halfW * 2 * 1.6, 2.8 * halfH * IMAGE_ASPECT);
  const h = w / IMAGE_ASPECT;
  const sunX = (SUN_SCREEN_X - 0.5) * 2 * halfW + frame.baseX;
  return {
    x: sunX - (SKY.sunU - 0.5) * w,
    y: CAMERA_Y + (SKY.horizonRow - 0.5) * h,
    z: -d,
    w,
    h,
  };
}

/** Scroll journey keyframes: [progress, camera position, look target]. */
type Vec3 = [number, number, number];
const o = PORTAL_OPENING;
export const CAMERA_PATH: { p: number; pos: Vec3; look: Vec3 }[] = [
  { p: 0, pos: [0, CAMERA_Y, 0], look: [0, CAMERA_Y, -30] },
  { p: 0.2, pos: [0.2, CAMERA_Y + 0.03, -1.0], look: [0.35, CAMERA_Y + 0.04, -30] },
  // Pass to the right of the woman (her plane is transparent there) to reveal the depth.
  { p: 0.35, pos: [2.4, 2.0, -4.6], look: [3.3, 2.3, -30] },
  { p: 0.5, pos: [3.3, 2.35, -8.8], look: [4.0, 2.7, -30] },
  // Frame the portal opening, then push into it while the light takes over.
  { p: 0.8, pos: [o.x, o.y, o.z + 6.2], look: [o.x, o.y, -30] },
  { p: 1, pos: [o.x, o.y, o.z + 1.4], look: [o.x, o.y, -30] },
];

/** Project a world point seen from the resting camera to screen fractions (0..1, y down). */
export function projectRest(frame: Frame, x: number, y: number, z: number) {
  const d = -z;
  return {
    x: 0.5 + (x - frame.baseX) / (2 * frame.t * d * frame.aspect),
    y: 0.5 - (y - CAMERA_Y) / (2 * frame.t * d),
  };
}

/** Screen rectangle (fractions) of a plane seen from the resting camera. */
export function projectRect(frame: Frame, l: { x: number; y: number; z: number; w: number; h: number }) {
  const tl = projectRest(frame, l.x - l.w / 2, l.y + l.h / 2, l.z);
  const br = projectRest(frame, l.x + l.w / 2, l.y - l.h / 2, l.z);
  return { left: tl.x, top: tl.y, width: br.x - tl.x, height: br.y - tl.y };
}
