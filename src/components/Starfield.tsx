"use client";

import { useEffect, useRef } from "react";
import { seededRandom, r } from "@/lib/random";
import { debugFlags } from "@/lib/debug";
import {
  SPIRAL_A,
  SPIRAL_B,
  NUM_MAJOR_ARMS,
  NUM_MINOR_ARMS,
  MINOR_ARM_DENSITY,
  GALAXY_RADIUS,
  COS_INCL_MAX,
  getCosIncl,
  COS_ORIENT,
  SIN_ORIENT,
} from "@/lib/galaxy";

/* ── Constants ──────────────────────────────────────────────── */

const PHI = 1.6180339887; // golden ratio — prevents twinkle synchrony

// Star counts per category — galaxy stars drawn per frame, bgFill on offscreen canvas
const BULGE_STARS_DESKTOP = 6400;
const ARM_STARS_DESKTOP = 28800;
const DISK_STARS_DESKTOP = 4000;
const BG_FILL_STARS_DESKTOP = 16000; // rendered once to offscreen canvas
const BULGE_STARS_MOBILE = 3200;
const ARM_STARS_MOBILE = 14400;
const DISK_STARS_MOBILE = 2000;
const BG_FILL_STARS_MOBILE = 8000; // rendered once to offscreen canvas

// Depth-to-size mapping
const DEPTH_SIZE_MIN = 0.2;
const DEPTH_SIZE_MAX = 3.0;
const DEPTH_SIZE_CURVE = 2.0;

// Depth-to-speed mapping (NO jitter — must stay monotonic)
const DEPTH_SPEED_MIN = 0.005;
const DEPTH_SPEED_MAX = 0.06;

// Depth-to-alpha mapping
const DEPTH_ALPHA_MIN = 0.08;
const DEPTH_ALPHA_MAX = 0.95;

// Bulge distribution
const BULGE_SIGMA = 0.04;
const BULGE_DEPTH_CENTER = 0.5;
const BULGE_DEPTH_SIGMA = 0.15;

// Arm scatter — tighter for visible arm structure, still organic
const ARM_SCATTER_BASE = 0.008;
const ARM_SCATTER_SLOPE = 0.04;
const ARM_RADIAL_JITTER = 0.15; // ±15% radial jitter on spiral R
const ARM_DEPTH_MODE = 0.35; // triangular distribution peak

// Disk depth
const DISK_DEPTH_EXPONENT = 2.0;

// Orbital motion — differential rotation
const OMEGA_BASE = 0.003; // rad/s base angular velocity
const OMEGA_SOFTENING = 0.03; // prevents division by zero at r=0

// Mouse tilt
const MAX_TILT_DEG = 5;
const TILT_LERP = 0.06;

// Safety cap for elapsed accumulator — prevents jumps from browser throttling.
// Visibility API resets lastTimeRef on tab return, so this is a secondary guard.
const MAX_ELAPSED_DELTA_MS = 500;

// Resize debounce
const RESIZE_DEBOUNCE_MS = 150;

// Star color palette — weighted: mostly white, some blue/purple, rare orange
const STAR_COLORS = [
  [232, 232, 240], // bright white
  [232, 232, 240], // bright white (dup for weight)
  [192, 192, 208], // silver
  [192, 192, 208], // silver (dup for weight)
  [224, 224, 240], // silver-light
  [224, 224, 240], // silver-light (dup for weight)
  [160, 160, 190], // dimmer silver
  [160, 160, 190], // dimmer silver (dup for weight)
  [140, 150, 230], // blue
  [160, 170, 240], // light blue
  [180, 140, 220], // purple
  [200, 160, 235], // light purple
  [240, 180, 120], // warm orange
] as const;

// Warm colors for bulge stars (~60% chance)
const WARM_COLORS = [
  [240, 220, 200], // warm white
  [235, 200, 180], // pale gold
  [230, 190, 170], // warm pink-gold
] as const;

// Pre-computed fillStyle strings — avoids 4k+ string allocations per frame
const STAR_FILL_STYLES: string[] = STAR_COLORS.map(
  ([r, g, b]) => `rgb(${r}, ${g}, ${b})`,
);
const WARM_FILL_STYLES: string[] = WARM_COLORS.map(
  ([r, g, b]) => `rgb(${r}, ${g}, ${b})`,
);

// Twinkle sine lookup table — replaces per-star Math.sin with array lookup
const TWINKLE_LUT_SIZE = 256;
const TWINKLE_LUT_MASK = TWINKLE_LUT_SIZE - 1; // for bitwise AND wrap
const TWINKLE_LUT = new Float32Array(TWINKLE_LUT_SIZE);
for (let i = 0; i < TWINKLE_LUT_SIZE; i++) {
  TWINKLE_LUT[i] = Math.sin((i / TWINKLE_LUT_SIZE) * Math.PI * 2);
}
const TWINKLE_INV_2PI = TWINKLE_LUT_SIZE / (Math.PI * 2);

// Angular velocity bucketing — eliminates per-star orbital trig
const AV_BUCKETS = 128;
const AV_MIN = OMEGA_BASE / (GALAXY_RADIUS + OMEGA_SOFTENING);
const AV_MAX = OMEGA_BASE / OMEGA_SOFTENING;
const AV_RANGE = AV_MAX - AV_MIN;
const AV_STEP = AV_RANGE / AV_BUCKETS;
const AV_BUCKET_COS = new Float64Array(AV_BUCKETS);
const AV_BUCKET_SIN = new Float64Array(AV_BUCKETS);

// Periodic theta refresh interval (seconds) to prevent bucket drift
const THETA_REFRESH_INTERVAL = 60;

// Seed offsets (stride=10 to avoid collisions)
const SEED = {
  THETA: 0,
  RADIAL: 1,
  DEPTH: 2,
  SIZE_JITTER: 3,
  ALPHA_JITTER: 4,
  COLOR: 5,
  PERP: 6,
  PERP2: 7,
  ARM_SELECT: 8,
} as const;

/* ── Types ──────────────────────────────────────────────────── */

type StarCategory = "bulge" | "arm" | "disk" | "bgFill";

// Galaxy star — drawn per frame (bulge/arm/disk)
type Star = {
  size: number;
  baseAlpha: number;
  galaxyR: number;
  galaxyTheta: number; // base angle (updated on periodic refresh)
  angularVel: number;
  colorIndex: number;
  twinklePhase: number;
  category: StarCategory;
  warmColorIndex: number; // index into WARM_COLORS, -1 = use STAR_COLORS
  cosTheta0: number; // pre-computed cos(galaxyTheta)
  sinTheta0: number; // pre-computed sin(galaxyTheta)
  avBucket: number; // angular velocity bucket index
};

// bgFill star — rendered once to offscreen canvas (separate from per-frame loop)
type BgFillStar = {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  parallaxSpeed: number;
  colorIndex: number;
};

/* ── Depth-to-property mapping ─────────────────────────────── */

function depthToSize(depth: number, jitter: number): number {
  const curve = Math.pow(depth, DEPTH_SIZE_CURVE);
  const base = DEPTH_SIZE_MIN + (DEPTH_SIZE_MAX - DEPTH_SIZE_MIN) * curve;
  const jittered = base * (0.7 + jitter * 0.6);
  return r(Math.max(DEPTH_SIZE_MIN, Math.min(DEPTH_SIZE_MAX, jittered)));
}

function depthToSpeed(depth: number): number {
  return DEPTH_SPEED_MIN + (DEPTH_SPEED_MAX - DEPTH_SPEED_MIN) * depth * depth;
}

function depthToAlpha(depth: number, jitter: number): number {
  const base = DEPTH_ALPHA_MIN + (DEPTH_ALPHA_MAX - DEPTH_ALPHA_MIN) * depth;
  const jittered = base * (0.8 + jitter * 0.4);
  return r(Math.max(0.1, Math.min(1.0, jittered)));
}

function triangularSample(
  u: number,
  lo: number,
  hi: number,
  mode: number,
): number {
  const fc = (mode - lo) / (hi - lo);
  if (u < fc) {
    return lo + Math.sqrt(u * (hi - lo) * (mode - lo));
  }
  return hi - Math.sqrt((1 - u) * (hi - lo) * (hi - mode));
}

function galaxyToScreen(gx: number, gy: number): { x: number; y: number } {
  // Use widest projection (COS_INCL_MAX) for generation-time culling
  // so no star visible at any scroll position is discarded
  const py = gy * COS_INCL_MAX;
  return {
    x: 0.5 + gx * COS_ORIENT - py * SIN_ORIENT,
    y: 0.5 + gx * SIN_ORIENT + py * COS_ORIENT,
  };
}

function orbitalVelocity(radius: number): number {
  return OMEGA_BASE / (radius + OMEGA_SOFTENING);
}

/* ── Star generation (deterministic via seeded PRNG) ─────── */

function seededGaussian(seed1: number, seed2: number): number {
  const u1 = Math.max(0.0001, seededRandom(seed1));
  const u2 = seededRandom(seed2);
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

type GeneratedStars = {
  galaxyStars: Star[]; // bulge + arm + disk — drawn per frame
  bgFillStars: BgFillStar[]; // rendered once to offscreen canvas
  avgBgParallaxSpeed: number; // average parallax speed for bgFill composite
};

function generateStars(isMobile: boolean): GeneratedStars {
  const bulgeCount = isMobile ? BULGE_STARS_MOBILE : BULGE_STARS_DESKTOP;
  const armCount = isMobile ? ARM_STARS_MOBILE : ARM_STARS_DESKTOP;
  const diskCount = isMobile ? DISK_STARS_MOBILE : DISK_STARS_DESKTOP;
  const bgFillCount = isMobile ? BG_FILL_STARS_MOBILE : BG_FILL_STARS_DESKTOP;
  const totalArms = NUM_MAJOR_ARMS + NUM_MINOR_ARMS;
  const stars: Star[] = [];

  // ── Bulge stars — dense Gaussian cluster at galaxy center ──
  for (let i = 0; i < bulgeCount; i++) {
    const seed = i * 10 + 1;

    const rawR =
      Math.abs(seededGaussian(seed + SEED.RADIAL, seed + SEED.PERP)) *
      BULGE_SIGMA;
    const galaxyR = Math.min(rawR, GALAXY_RADIUS);
    const galaxyTheta = seededRandom(seed + SEED.THETA) * Math.PI * 2;

    const gx = galaxyR * Math.cos(galaxyTheta);
    const gy = galaxyR * Math.sin(galaxyTheta);
    const { x, y } = galaxyToScreen(gx, gy);

    if (x < -0.5 || x > 1.5 || y < -0.5 || y > 1.5) continue;

    const rawDepth =
      BULGE_DEPTH_CENTER +
      seededGaussian(seed + SEED.DEPTH, seed + SEED.PERP2) *
        BULGE_DEPTH_SIGMA;
    const depth = r(Math.max(0.01, Math.min(0.99, rawDepth)), 4);

    const sizeJitter = seededRandom(seed + SEED.SIZE_JITTER);
    const alphaJitter = seededRandom(seed + SEED.ALPHA_JITTER);

    // 60% of bulge stars use warm colors
    const useWarm = seededRandom(seed + SEED.COLOR) < 0.6;
    const warmIdx = useWarm
      ? Math.floor(seededRandom(seed + SEED.COLOR + 100) * WARM_COLORS.length)
      : -1;

    const av = orbitalVelocity(galaxyR);
    stars.push({
      size: depthToSize(depth, sizeJitter),
      baseAlpha: depthToAlpha(depth, alphaJitter),
      galaxyR,
      galaxyTheta,
      angularVel: av,
      colorIndex: Math.floor(
        seededRandom(seed + SEED.COLOR + 200) * STAR_COLORS.length,
      ),
      twinklePhase: i * PHI,
      category: "bulge",
      warmColorIndex: warmIdx,
      cosTheta0: Math.cos(galaxyTheta),
      sinTheta0: Math.sin(galaxyTheta),
      avBucket: Math.max(0, Math.min(AV_BUCKETS - 1,
        Math.floor((av - AV_MIN) / AV_STEP))),
    });
  }

  // ── Arm stars — distributed along logarithmic spiral arms ──
  const totalWeight = NUM_MAJOR_ARMS + NUM_MINOR_ARMS * MINOR_ARM_DENSITY;

  for (let i = 0; i < armCount; i++) {
    const seed = (bulgeCount + i) * 10 + 1000;

    const armRaw = seededRandom(seed + SEED.ARM_SELECT);
    let armIndex: number;
    const weightedPos = armRaw * totalWeight;

    if (weightedPos < NUM_MAJOR_ARMS) {
      armIndex = Math.floor(weightedPos);
    } else {
      armIndex =
        NUM_MAJOR_ARMS +
        Math.floor((weightedPos - NUM_MAJOR_ARMS) / MINOR_ARM_DENSITY);
      armIndex = Math.min(armIndex, totalArms - 1);
    }

    const armPhase = (2 * Math.PI * armIndex) / totalArms;
    const theta = seededRandom(seed + SEED.THETA) * 4 * Math.PI;

    const baseR = SPIRAL_A * Math.exp(SPIRAL_B * theta);
    const radialJitter =
      1 + (seededRandom(seed + SEED.RADIAL) - 0.5) * 2 * ARM_RADIAL_JITTER;
    const spiralR = baseR * radialJitter;
    if (spiralR > GALAXY_RADIUS) continue;

    const scatter = ARM_SCATTER_BASE + ARM_SCATTER_SLOPE * spiralR;
    const perpOffset =
      seededGaussian(seed + SEED.PERP, seed + SEED.PERP2) * scatter;

    const baseAngle = theta + armPhase;
    const gx =
      spiralR * Math.cos(baseAngle) + perpOffset * -Math.sin(baseAngle);
    const gy =
      spiralR * Math.sin(baseAngle) + perpOffset * Math.cos(baseAngle);

    const galaxyR = Math.sqrt(gx * gx + gy * gy);
    const galaxyTheta = Math.atan2(gy, gx);

    const { x, y } = galaxyToScreen(gx, gy);
    if (x < -0.5 || x > 1.5 || y < -0.5 || y > 1.5) continue;

    const rawDepth = seededRandom(seed + SEED.DEPTH);
    const depth = r(triangularSample(rawDepth, 0.0, 1.0, ARM_DEPTH_MODE), 4);

    const sizeJitter = seededRandom(seed + SEED.SIZE_JITTER);
    const alphaJitter = seededRandom(seed + SEED.ALPHA_JITTER);

    const distFromArm = Math.abs(perpOffset) / Math.max(scatter, 0.001);
    const brightnessBoost = r(1 - distFromArm * 0.6);

    const bandSeed = bulgeCount + i;

    const av = orbitalVelocity(galaxyR);
    stars.push({
      size: depthToSize(depth, sizeJitter),
      baseAlpha: r(depthToAlpha(depth, alphaJitter) * brightnessBoost),
      galaxyR,
      galaxyTheta,
      angularVel: av,
      colorIndex: Math.floor(
        seededRandom(seed + SEED.COLOR) * STAR_COLORS.length,
      ),
      twinklePhase: bandSeed * PHI,
      category: "arm",
      warmColorIndex: -1,
      cosTheta0: Math.cos(galaxyTheta),
      sinTheta0: Math.sin(galaxyTheta),
      avBucket: Math.max(0, Math.min(AV_BUCKETS - 1,
        Math.floor((av - AV_MIN) / AV_STEP))),
    });
  }

  // ── Disk/halo stars — sparse fill between arms ─────────────
  for (let i = 0; i < diskCount; i++) {
    const seed = (bulgeCount + armCount + i) * 10 + 5000;

    const galaxyR =
      Math.sqrt(seededRandom(seed + SEED.RADIAL)) * GALAXY_RADIUS;
    const galaxyTheta = seededRandom(seed + SEED.THETA) * Math.PI * 2;

    const gx = galaxyR * Math.cos(galaxyTheta);
    const gy = galaxyR * Math.sin(galaxyTheta);
    const { x, y } = galaxyToScreen(gx, gy);

    if (x < -0.5 || x > 1.5 || y < -0.5 || y > 1.5) continue;

    const depth = r(
      Math.pow(seededRandom(seed + SEED.DEPTH), DISK_DEPTH_EXPONENT),
      4,
    );

    const sizeJitter = seededRandom(seed + SEED.SIZE_JITTER);
    const alphaJitter = seededRandom(seed + SEED.ALPHA_JITTER);

    const av = orbitalVelocity(galaxyR);
    stars.push({
      size: depthToSize(depth, sizeJitter) * 0.7,
      baseAlpha: depthToAlpha(depth, alphaJitter) * 0.6,
      galaxyR,
      galaxyTheta,
      angularVel: av,
      colorIndex: Math.floor(
        seededRandom(seed + SEED.COLOR) * STAR_COLORS.length,
      ),
      twinklePhase: (bulgeCount + armCount + i) * PHI,
      category: "disk",
      warmColorIndex: -1,
      cosTheta0: Math.cos(galaxyTheta),
      sinTheta0: Math.sin(galaxyTheta),
      avBucket: Math.max(0, Math.min(AV_BUCKETS - 1,
        Math.floor((av - AV_MIN) / AV_STEP))),
    });
  }

  // ── Background fill stars — tiny dim dots filling all dark space ──
  const bgFillStars: BgFillStar[] = [];
  let bgSpeedSum = 0;

  for (let i = 0; i < bgFillCount; i++) {
    const seed = (bulgeCount + armCount + diskCount + i) * 10 + 9000;

    const x = seededRandom(seed + SEED.THETA);
    const y = seededRandom(seed + SEED.RADIAL);
    const depth = r(Math.pow(seededRandom(seed + SEED.DEPTH), 3.0), 4); // very far-biased

    const sizeJitter = seededRandom(seed + SEED.SIZE_JITTER);
    // Tiny and dim: 0.2-0.5px, alpha 0.05-0.2
    const size = r(0.2 + sizeJitter * 0.3);
    const alpha = r(0.05 + seededRandom(seed + SEED.ALPHA_JITTER) * 0.15, 3);
    const speed = depthToSpeed(depth) * 0.3;

    bgFillStars.push({
      x: r(x, 4),
      y: r(y, 4),
      size,
      baseAlpha: alpha,
      parallaxSpeed: speed,
      colorIndex: Math.floor(
        seededRandom(seed + SEED.COLOR) * STAR_COLORS.length,
      ),
    });
    bgSpeedSum += speed;
  }

  // Sort galaxy stars by color key to batch fillStyle changes.
  // Additive blending (globalCompositeOperation = "lighter") is commutative
  // within the star pass, so draw order does not affect the per-pixel result.
  stars.sort((a, b) => {
    const aKey = a.warmColorIndex >= 0 ? 100 + a.warmColorIndex : a.colorIndex;
    const bKey = b.warmColorIndex >= 0 ? 100 + b.warmColorIndex : b.colorIndex;
    return aKey - bKey;
  });

  return {
    galaxyStars: stars,
    bgFillStars,
    avgBgParallaxSpeed:
      bgFillStars.length > 0 ? bgSpeedSum / bgFillStars.length : 0,
  };
}

/* ── Debug flag → category check ─────────────────────────────── */

const CATEGORY_FLAG_MAP: Record<StarCategory, keyof typeof debugFlags> = {
  bulge: "bulgeStars",
  arm: "armStars",
  disk: "diskStars",
  bgFill: "bgFillStars",
};

/* ── Component ──────────────────────────────────────────────── */

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const isTouchRef = useRef(false);
  const starsRef = useRef<Star[]>([]); // galaxy stars only (bulge/arm/disk)
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null); // offscreen bgFill
  const bgStarsRef = useRef<BgFillStar[]>([]); // bgFill star data (for re-render on resize)
  const bgParallaxSpeedRef = useRef(0); // average parallax speed for bgFill layer
  const tiltRef = useRef({
    currentX: 0,
    currentY: 0,
    targetX: 0,
    targetY: 0,
  });
  const mouseRef = useRef({ x: 0, y: 0 });
  const lastTimeRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });
  const elapsedRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ── Helper: apply generated stars and render bgFill offscreen ──
    function applyGenerated(gen: GeneratedStars) {
      starsRef.current = gen.galaxyStars;
      bgStarsRef.current = gen.bgFillStars;
      bgParallaxSpeedRef.current = gen.avgBgParallaxSpeed;
      renderBgFillOffscreen(gen.bgFillStars);
    }

    // ── Render bgFill stars to an offscreen canvas (once) ───────
    function renderBgFillOffscreen(bgStars: BgFillStar[]) {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;

      // Use 1x CSS resolution — bgFill stars are 0.2-0.5px, subpixel detail irrelevant
      let bgCanvas = bgCanvasRef.current;
      if (!bgCanvas) {
        bgCanvas = document.createElement("canvas");
        bgCanvasRef.current = bgCanvas;
      }
      bgCanvas.width = w;
      bgCanvas.height = h;

      const bgCtx = bgCanvas.getContext("2d");
      if (!bgCtx) return;

      bgCtx.clearRect(0, 0, w, h);
      bgCtx.globalCompositeOperation = "lighter";

      let currentFill = "";
      for (let i = 0; i < bgStars.length; i++) {
        const star = bgStars[i];
        const sx = star.x * w;
        const sy = star.y * h;

        bgCtx.globalAlpha = star.baseAlpha;
        const fill = STAR_FILL_STYLES[star.colorIndex];
        if (fill !== currentFill) {
          currentFill = fill;
          bgCtx.fillStyle = fill;
        }

        const d = star.size * 2;
        bgCtx.fillRect(sx - star.size, sy - star.size, d, d);
      }

      bgCtx.globalCompositeOperation = "source-over";
      bgCtx.globalAlpha = 1;
    }

    // ── Touch detection ─────────────────────────────────────
    function handleTouch() {
      if (isTouchRef.current) return;
      isTouchRef.current = true;
      applyGenerated(generateStars(true));
    }
    window.addEventListener("touchstart", handleTouch, {
      once: true,
      passive: true,
    });

    const isTouch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      isTouchRef.current = true;
      applyGenerated(generateStars(true));
    } else {
      applyGenerated(generateStars(false));
    }

    // ── Mouse tracking (for tilt + idle detection) ────────────
    function handleMouse(e: MouseEvent) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
      markActive();
    }
    window.addEventListener("mousemove", handleMouse, { passive: true });

    // ── Scroll tracking (for idle detection) ────────────────
    function handleScroll() {
      markActive();
    }
    window.addEventListener("scroll", handleScroll, { passive: true });

    // ── Touch tracking (for idle detection on mobile) ──────
    function handleTouchActivity() {
      markActive();
    }
    window.addEventListener("touchstart", handleTouchActivity, { passive: true });
    window.addEventListener("touchmove", handleTouchActivity, { passive: true });

    // ── Canvas sizing (DPR-aware) ───────────────────────────
    let resizeTimeout: ReturnType<typeof setTimeout>;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w, h };
      // Re-render bgFill offscreen canvas at new size
      if (bgStarsRef.current.length > 0) {
        renderBgFillOffscreen(bgStarsRef.current);
      }
    }
    resize();

    const observer = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resize, RESIZE_DEBOUNCE_MS);
    });
    observer.observe(document.documentElement);

    // ── Reduced motion check ────────────────────────────────
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // ── Idle throttling — drop to ~10fps when no scroll/mouse activity ──
    const ACTIVE_INTERVAL = 0; // every frame when active
    const IDLE_INTERVAL = 100; // ~10fps when idle
    const IDLE_TIMEOUT = 200; // ms before entering idle mode
    let minFrameInterval = ACTIVE_INTERVAL;

    // ── Theta refresh tracking — prevents AV bucket drift ──
    let lastRefreshElapsed = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    function markActive() {
      minFrameInterval = ACTIVE_INTERVAL;
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        minFrameInterval = IDLE_INTERVAL;
      }, IDLE_TIMEOUT);
    }

    // ── Render loop ─────────────────────────────────────────
    function draw(timestamp: number) {
      // Throttle frame rate when idle
      if (timestamp - lastTimeRef.current < minFrameInterval) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const rawDelta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx!.clearRect(0, 0, w, h);

      if (!prefersReducedMotion) {
        elapsedRef.current += Math.min(rawDelta, MAX_ELAPSED_DELTA_MS) / 1000;
      }
      const elapsed = elapsedRef.current;

      const now = prefersReducedMotion ? 0 : timestamp;
      const scrollY = window.scrollY;
      const cosIncl = getCosIncl(scrollY); // dynamic inclination from scroll
      const stars = starsRef.current;

      // Diagonal-based scale — ensures galaxy extends beyond all edges
      // on both landscape and portrait viewports for immersive feel
      const uScale = Math.hypot(w, h) * 0.7;
      const offsetX = w / 2;
      const offsetY = h / 2;

      // ── Update tilt (desktop only) ──────────────────────
      if (!isTouchRef.current && !prefersReducedMotion) {
        const mx = (mouseRef.current.x / w - 0.5) * 2;
        const my = (mouseRef.current.y / h - 0.5) * 2;
        tiltRef.current.targetX = -my * MAX_TILT_DEG;
        tiltRef.current.targetY = mx * MAX_TILT_DEG;
      }

      tiltRef.current.currentX +=
        (tiltRef.current.targetX - tiltRef.current.currentX) * TILT_LERP;
      tiltRef.current.currentY +=
        (tiltRef.current.targetY - tiltRef.current.currentY) * TILT_LERP;

      if (canvas) {
        const rx = r(tiltRef.current.currentX, 3);
        const ry = r(tiltRef.current.currentY, 3);
        if (Math.abs(rx) > 0.01 || Math.abs(ry) > 0.01) {
          canvas.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        } else {
          canvas.style.transform = "";
        }
      }

      // ── Additive blending for natural glow accumulation ───
      ctx!.globalCompositeOperation = "lighter";

      // ── Composite bgFill from offscreen canvas ────────────
      const bgCanvas = bgCanvasRef.current;
      if (bgCanvas && debugFlags.bgFillStars) {
        ctx!.globalAlpha = 1;
        const offset = -scrollY * bgParallaxSpeedRef.current;
        const wrappedOffset = ((offset % h) + h) % h;
        // Draw the offscreen bgFill layer with parallax offset + wrap seam
        ctx!.drawImage(bgCanvas, 0, wrappedOffset);
        if (wrappedOffset > 0) {
          ctx!.drawImage(bgCanvas, 0, wrappedOffset - h);
        }
      }

      // ── Pre-compute AV bucket cos/sin for this frame ─────
      for (let b = 0; b < AV_BUCKETS; b++) {
        const bucketAV = AV_MIN + (b + 0.5) * AV_STEP;
        const angle = bucketAV * elapsed;
        AV_BUCKET_COS[b] = Math.cos(angle);
        AV_BUCKET_SIN[b] = Math.sin(angle);
      }

      // ── Periodic theta refresh — prevent bucket drift ─────
      if (elapsed - lastRefreshElapsed > THETA_REFRESH_INTERVAL) {
        lastRefreshElapsed = elapsed;
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const exact = s.galaxyTheta + s.angularVel * elapsed;
          s.cosTheta0 = Math.cos(exact);
          s.sinTheta0 = Math.sin(exact);
          s.galaxyTheta = exact;
        }
      }

      // ── Draw galaxy stars (bulge/arm/disk) ────────────────
      // Hoist debug flag reads outside the hot loop
      const showBulge = debugFlags.bulgeStars;
      const showArm = debugFlags.armStars;
      const showDisk = debugFlags.diskStars;

      // Twinkle LUT time factor
      const twinkleTime = prefersReducedMotion ? 0 : now * 0.001;

      // Track current fillStyle to skip redundant ctx state changes
      // (stars are sorted by color key, so runs of same fill are long)
      let currentFill = "";

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        // Check debug toggle for this category (hoisted reads)
        const cat = star.category;
        if (
          (cat === "bulge" && !showBulge) ||
          (cat === "arm" && !showArm) ||
          (cat === "disk" && !showDisk)
        )
          continue;

        // Early alpha cull — skip all computation for stars too dim to be visible.
        // Twinkle minimum is baseAlpha * 0.7 (when sin = -1), threshold is 0.02.
        if (star.baseAlpha < 0.029) continue;

        // Orbital motion via angle-addition identity (no per-star trig):
        // cos(theta0 + av*t) = cosTheta0 * cos(av*t) - sinTheta0 * sin(av*t)
        // sin(theta0 + av*t) = sinTheta0 * cos(av*t) + cosTheta0 * sin(av*t)
        const cAV = AV_BUCKET_COS[star.avBucket];
        const sAV = AV_BUCKET_SIN[star.avBucket];
        const gx = star.galaxyR * (star.cosTheta0 * cAV - star.sinTheta0 * sAV);
        const gy = star.galaxyR * (star.sinTheta0 * cAV + star.cosTheta0 * sAV);

        const py = gy * cosIncl; // dynamic inclination from scroll
        const projX = 0.5 + gx * COS_ORIENT - py * SIN_ORIENT;
        const projY = 0.5 + gx * SIN_ORIENT + py * COS_ORIENT;

        const sx = offsetX + (projX - 0.5) * uScale;
        const sy = offsetY + (projY - 0.5) * uScale;

        // Twinkle via LUT (no per-star Math.sin)
        let twinkle: number;
        if (prefersReducedMotion) {
          twinkle = star.baseAlpha;
        } else {
          const twinkleAngle = twinkleTime + star.twinklePhase;
          const idx = ((twinkleAngle * TWINKLE_INV_2PI) % TWINKLE_LUT_SIZE + TWINKLE_LUT_SIZE) & TWINKLE_LUT_MASK;
          twinkle = star.baseAlpha * (0.7 + 0.3 * TWINKLE_LUT[idx]);
        }

        if (twinkle < 0.02) continue;

        // Color: pre-computed fill style lookup, skip if unchanged
        ctx!.globalAlpha = twinkle;
        const fill =
          star.warmColorIndex >= 0
            ? WARM_FILL_STYLES[star.warmColorIndex]
            : STAR_FILL_STYLES[star.colorIndex];
        if (fill !== currentFill) {
          currentFill = fill;
          ctx!.fillStyle = fill;
        }

        // Use cheap fillRect for small stars; arc only for large prominent ones.
        // Bulge stars keep circles up to 2.0px since they're brightest/most central.
        const useRect =
          star.size < 1.5 || (cat !== "bulge" && star.size < 2.0);
        if (useRect) {
          const d = star.size * 2;
          ctx!.fillRect(sx - star.size, sy - star.size, d, d);
        } else {
          ctx!.beginPath();
          ctx!.arc(sx, sy, star.size, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;

      if (!prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }

    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(draw);

    // In reduced-motion mode, the rAF loop stops after one frame.
    // Still need to respond to scroll for dynamic inclination changes.
    let onScroll: (() => void) | null = null;
    if (prefersReducedMotion) {
      onScroll = () => {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(() => draw(performance.now()));
      };
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // ── Pause when tab is hidden — save CPU/battery ─────────
    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
      } else {
        lastTimeRef.current = performance.now();
        rafRef.current = requestAnimationFrame(draw);
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("touchstart", handleTouchActivity);
      window.removeEventListener("touchmove", handleTouchActivity);
      window.removeEventListener("scroll", handleScroll);
      if (onScroll) window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (idleTimer) clearTimeout(idleTimer);
      observer.disconnect();
      clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[1]"
      style={{ willChange: "transform" }}
    />
  );
}
