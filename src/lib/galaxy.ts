// Shared galaxy geometry constants used by Starfield + NebulaLayer

// Logarithmic spiral: r = a * e^(b * theta)
export const SPIRAL_A = 0.02; // initial radius (normalized)
export const SPIRAL_B = 0.3; // winding tightness
export const NUM_MAJOR_ARMS = 2;
export const NUM_MINOR_ARMS = 2;
export const MINOR_ARM_DENSITY = 0.4; // minor arms get 40% the star count
export const GALAXY_RADIUS = 0.72; // max radius — ~30% extends beyond viewport for immersion

// Scroll-driven inclination: camera angle changes as user scrolls
export const INCL_START_DEG = 55; // scrollY = 0 (angled oval)
export const INCL_END_DEG = 12; // scrollY = SCROLL_RANGE (nearly face-on)
export const INCL_SCROLL_RANGE = 2500; // px over which transition completes

// Widest projection — used for generation-time culling so no visible star is ever discarded
export const COS_INCL_MAX = Math.cos((INCL_END_DEG * Math.PI) / 180); // ~0.978

/** Compute dynamic COS_INCL from scroll position. Smoothstep easing. */
export function getCosIncl(scrollY: number): number {
  const t = Math.min(Math.max(scrollY / INCL_SCROLL_RANGE, 0), 1);
  const eased = t * t * (3 - 2 * t); // smoothstep
  const deg = INCL_START_DEG + (INCL_END_DEG - INCL_START_DEG) * eased;
  return Math.cos((deg * Math.PI) / 180);
}

// Orientation: rotate projected galaxy to the existing 35deg diagonal
export const ORIENT_DEG = 35;
export const ORIENT_RAD = (ORIENT_DEG * Math.PI) / 180;
export const COS_ORIENT = Math.cos(ORIENT_RAD);
export const SIN_ORIENT = Math.sin(ORIENT_RAD);
