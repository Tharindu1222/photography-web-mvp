/**
 * Mutable per-frame state shared between GSAP (DOM side) and the R3F scene.
 * Kept outside React so pointer moves, scroll and the entrance never cause re-renders.
 */
export const heroState = {
  /** Raw scroll progress through the pinned hero, 0..1 (written by ScrollTrigger). */
  progress: 0,
  /** Damped progress, written by the camera rig and read by other scene parts. */
  smoothProgress: 0,
  /** Normalised pointer position, -1..1 (y down). */
  pointerX: 0,
  pointerY: 0,
  pointerEnabled: false,
  /** Entrance reveal per layer, 0..1 (animated by GSAP). */
  intro: { sky: 0, water: 0, distant: 0, portal: 0, woman: 0, particles: 0 },
};

export function resetHeroState() {
  heroState.progress = 0;
  heroState.smoothProgress = 0;
  heroState.pointerX = 0;
  heroState.pointerY = 0;
  heroState.pointerEnabled = false;
  for (const key of Object.keys(heroState.intro) as (keyof typeof heroState.intro)[]) {
    heroState.intro[key] = 0;
  }
}
