"use client";

import { useEffect, useRef } from "react";
import { seededRandom, r } from "@/lib/random";

/* ── Constants ──────────────────────────────────────────────── */

const PHI = 1.6180339887; // golden ratio — prevents twinkle synchrony
const BAND_ANGLE_DEG = 35; // diagonal band angle
const BAND_ANGLE_RAD = (BAND_ANGLE_DEG * Math.PI) / 180;
const BAND_COS = Math.cos(BAND_ANGLE_RAD);
const BAND_SIN = Math.sin(BAND_ANGLE_RAD);

// Star counts (desktop)
const BG_STARS_DESKTOP = 200;
const BAND_STARS_DESKTOP = 600;

// Star counts (mobile — halved)
const BG_STARS_MOBILE = 100;
const BAND_STARS_MOBILE = 300;

// Parallax layer speeds (fraction of scrollY)
const LAYER_SPEEDS = [0.02, 0.05, 0.01]; // far, mid, band

// Mouse tilt
const MAX_TILT_DEG = 5;
const TILT_LERP = 0.06;

// Frame budget
const MAX_FRAME_DELTA = 32; // ms — skip rendering if frame took longer

// Resize debounce
const RESIZE_DEBOUNCE_MS = 150;

// Silver/white palette for stars
const STAR_COLORS = [
  [232, 232, 240], // foreground — bright white
  [192, 192, 208], // silver
  [224, 224, 240], // silver-light
  [160, 160, 190], // dimmer silver
] as const;

/* ── Types ──────────────────────────────────────────────────── */

type Star = {
  x: number; // 0-1 normalized
  y: number; // 0-1 normalized
  size: number; // radius in CSS px
  baseAlpha: number; // base opacity
  layer: 0 | 1 | 2; // 0=far, 1=mid, 2=band
  color: readonly [number, number, number];
  seed: number; // for twinkle phase offset
};

/* ── Star generation (deterministic via seeded PRNG) ─────── */

/**
 * Approximate Gaussian via Box-Muller-ish transform using seeded random.
 * Returns value centered at 0 with std dev ~1.
 */
function seededGaussian(seed1: number, seed2: number): number {
  const u1 = Math.max(0.0001, seededRandom(seed1));
  const u2 = seededRandom(seed2);
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function generateStars(isMobile: boolean): Star[] {
  const bgCount = isMobile ? BG_STARS_MOBILE : BG_STARS_DESKTOP;
  const bandCount = isMobile ? BAND_STARS_MOBILE : BAND_STARS_DESKTOP;
  const stars: Star[] = [];

  // Background stars — uniform scatter, layers 0 and 1
  for (let i = 0; i < bgCount; i++) {
    const seed = i * 7 + 1;
    const layer = seededRandom(seed + 3) < 0.6 ? 0 : 1; // 60% far, 40% mid
    const sizeClass = seededRandom(seed + 4);
    const size =
      sizeClass < 0.6
        ? r(0.4 + seededRandom(seed + 5) * 0.4) // small: 0.4-0.8
        : sizeClass < 0.9
          ? r(0.8 + seededRandom(seed + 5) * 0.5) // medium: 0.8-1.3
          : r(1.3 + seededRandom(seed + 5) * 0.7); // large: 1.3-2.0

    stars.push({
      x: r(seededRandom(seed), 4),
      y: r(seededRandom(seed + 1), 4),
      size,
      baseAlpha: r(0.2 + seededRandom(seed + 2) * 0.5),
      layer: layer as 0 | 1,
      color: STAR_COLORS[Math.floor(seededRandom(seed + 6) * STAR_COLORS.length)],
      seed: i,
    });
  }

  // Band stars — concentrated along the diagonal band, layer 2
  // Band runs from bottom-left to top-right at ~35 degrees
  // Center line: from (0.15, 0.85) to (0.85, 0.15) approximately
  const bandCenterX = 0.5;
  const bandCenterY = 0.5;
  // Band width (perpendicular spread, as fraction of diagonal)
  const bandWidth = 0.15; // ±15% of canvas from center line

  for (let i = 0; i < bandCount; i++) {
    const seed = (bgCount + i) * 7 + 1000;

    // Position along the band axis (parametric t from -0.7 to 1.7 for overflow)
    const t = r(-0.7 + seededRandom(seed) * 2.4, 4);

    // Perpendicular offset with Gaussian falloff (denser at core)
    const perpOffset = r(seededGaussian(seed + 1, seed + 2) * bandWidth * 0.35, 4);

    // Convert from band-local coords to normalized canvas coords
    // Along-band direction: (cos(angle), -sin(angle))
    // Perpendicular: (sin(angle), cos(angle))
    const x = bandCenterX + t * BAND_COS + perpOffset * BAND_SIN;
    const y = bandCenterY - t * BAND_SIN + perpOffset * BAND_COS;

    // Skip stars way outside viewport
    if (x < -0.15 || x > 1.15 || y < -0.15 || y > 1.15) continue;

    const sizeClass = seededRandom(seed + 3);
    const size =
      sizeClass < 0.5
        ? r(0.3 + seededRandom(seed + 4) * 0.4) // small: 0.3-0.7
        : sizeClass < 0.85
          ? r(0.7 + seededRandom(seed + 4) * 0.5) // medium: 0.7-1.2
          : r(1.2 + seededRandom(seed + 4) * 0.8); // large: 1.2-2.0

    // Stars closer to band center are brighter
    const distFromCenter = Math.abs(perpOffset) / bandWidth;
    const brightnessBoost = r(1 - distFromCenter * 0.6);

    stars.push({
      x: r(x, 4),
      y: r(y, 4),
      size,
      baseAlpha: r((0.25 + seededRandom(seed + 5) * 0.55) * brightnessBoost),
      layer: 2,
      color: STAR_COLORS[Math.floor(seededRandom(seed + 6) * STAR_COLORS.length)],
      seed: bgCount + i,
    });
  }

  return stars;
}

/* ── Component ──────────────────────────────────────────────── */

export default function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);
  const isTouchRef = useRef(false);
  const starsRef = useRef<Star[]>([]);
  const tiltRef = useRef({ currentX: 0, currentY: 0, targetX: 0, targetY: 0 });
  const mouseRef = useRef({ x: 0, y: 0 });
  const lastTimeRef = useRef(0);
  const sizeRef = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // ── Touch detection ─────────────────────────────────────
    function handleTouch() {
      if (isTouchRef.current) return;
      isTouchRef.current = true;
      // Regenerate stars with halved count
      starsRef.current = generateStars(true);
    }
    window.addEventListener("touchstart", handleTouch, { once: true, passive: true });

    // Initial star generation
    const isTouch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      isTouchRef.current = true;
      starsRef.current = generateStars(true);
    } else {
      starsRef.current = generateStars(false);
    }

    // ── Mouse tracking (for tilt) ───────────────────────────
    function handleMouse(e: MouseEvent) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    }
    window.addEventListener("mousemove", handleMouse, { passive: true });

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
    }
    resize();

    // ResizeObserver with debounce
    const observer = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resize, RESIZE_DEBOUNCE_MS);
    });
    observer.observe(document.documentElement);

    // ── Reduced motion check ────────────────────────────────
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // ── Render loop ─────────────────────────────────────────
    function draw(timestamp: number) {
      const delta = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      // Adaptive frame budget — skip if frame is lagging
      if (delta > MAX_FRAME_DELTA && lastTimeRef.current > 0) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) {
        rafRef.current = requestAnimationFrame(draw);
        return;
      }

      ctx!.clearRect(0, 0, w, h);

      const now = prefersReducedMotion ? 0 : timestamp;
      const scrollY = window.scrollY;
      const stars = starsRef.current;

      // ── Update tilt (desktop only) ──────────────────────
      if (!isTouchRef.current && !prefersReducedMotion) {
        const mx = (mouseRef.current.x / w - 0.5) * 2; // -1 to 1
        const my = (mouseRef.current.y / h - 0.5) * 2; // -1 to 1
        tiltRef.current.targetX = -my * MAX_TILT_DEG; // rotateX: mouse up → tilt back
        tiltRef.current.targetY = mx * MAX_TILT_DEG; // rotateY: mouse right → tilt right
      }

      // Spring lerp toward target
      tiltRef.current.currentX +=
        (tiltRef.current.targetX - tiltRef.current.currentX) * TILT_LERP;
      tiltRef.current.currentY +=
        (tiltRef.current.targetY - tiltRef.current.currentY) * TILT_LERP;

      // Apply tilt as CSS transform
      if (canvas) {
        const rx = r(tiltRef.current.currentX, 3);
        const ry = r(tiltRef.current.currentY, 3);
        if (Math.abs(rx) > 0.01 || Math.abs(ry) > 0.01) {
          canvas.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        } else {
          canvas.style.transform = "";
        }
      }

      // ── Draw stars ──────────────────────────────────────
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const layerSpeed = LAYER_SPEEDS[star.layer];

        // Position with parallax offset
        const sx = star.x * w;
        const sy = star.y * h - scrollY * layerSpeed;

        // Wrap vertically so stars cycle
        const wrappedY = ((sy % h) + h) % h;

        // Twinkle
        const twinkle = prefersReducedMotion
          ? star.baseAlpha
          : star.baseAlpha *
            (0.7 + 0.3 * Math.sin(now * 0.001 + star.seed * PHI));

        if (twinkle < 0.02) continue; // invisible — skip draw

        const [cr, cg, cb] = star.color;
        ctx!.globalAlpha = twinkle;
        ctx!.fillStyle = `rgb(${cr}, ${cg}, ${cb})`;
        ctx!.beginPath();
        ctx!.arc(sx, wrappedY, star.size, 0, Math.PI * 2);
        ctx!.fill();
      }

      ctx!.globalAlpha = 1;
      if (!prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }

    // Kick off
    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(draw);

    // ── Cleanup ───────────────────────────────────────────
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchstart", handleTouch);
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
