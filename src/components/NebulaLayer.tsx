"use client";

import { useEffect, useRef } from "react";
import { seededRandom, r } from "@/lib/random";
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
  ORIENT_RAD,
} from "@/lib/galaxy";

/* ── Constants ──────────────────────────────────────────────── */

const GAS_PARTICLES_DESKTOP = 1000;
const GAS_PARTICLES_MOBILE = 500;

const BULGE_GAS_DESKTOP = 200;
const BULGE_GAS_MOBILE = 100;

const RESIZE_DEBOUNCE_MS = 150;

// Color temperature gradient: warm center → blue/purple outer
const COLOR_INNER: [number, number, number] = [230, 195, 170];
const COLOR_MID: [number, number, number] = [195, 180, 215];
const COLOR_OUTER: [number, number, number] = [150, 145, 215];

/* ── Types ──────────────────────────────────────────────────── */

type GasParticle = {
  gx: number; // galaxy-plane X
  gy: number; // galaxy-plane Y
  radius: number; // px at 1920 reference
  alpha: number; // peak alpha (very low, accumulates)
  color: [number, number, number];
};

type CoreGlow = {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  color: [number, number, number];
};

/* ── Helpers ─────────────────────────────────────────────────── */

/** Cull using widest projection so no particle visible at any scroll is discarded. */
function galaxyToScreenCull(gx: number, gy: number): { x: number; y: number } {
  const py = gy * COS_INCL_MAX;
  return {
    x: 0.5 + gx * COS_ORIENT - py * SIN_ORIENT,
    y: 0.5 + gx * SIN_ORIENT + py * COS_ORIENT,
  };
}

function seededGaussian(seed1: number, seed2: number): number {
  const u1 = Math.max(0.0001, seededRandom(seed1));
  const u2 = seededRandom(seed2);
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function colorByRadius(galaxyR: number): [number, number, number] {
  const t = Math.min(galaxyR / GALAXY_RADIUS, 1);
  if (t < 0.3) {
    const u = t / 0.3;
    return [
      Math.round(COLOR_INNER[0] + (COLOR_MID[0] - COLOR_INNER[0]) * u),
      Math.round(COLOR_INNER[1] + (COLOR_MID[1] - COLOR_INNER[1]) * u),
      Math.round(COLOR_INNER[2] + (COLOR_MID[2] - COLOR_INNER[2]) * u),
    ];
  }
  const u = (t - 0.3) / 0.7;
  return [
    Math.round(COLOR_MID[0] + (COLOR_OUTER[0] - COLOR_MID[0]) * u),
    Math.round(COLOR_MID[1] + (COLOR_OUTER[1] - COLOR_MID[1]) * u),
    Math.round(COLOR_MID[2] + (COLOR_OUTER[2] - COLOR_MID[2]) * u),
  ];
}

function noise(seed: number): number {
  return seededRandom(seed) * 0.6 + 0.4;
}

/* ── Sprite cache — one gradient per unique color ────────────── */

const spriteMap = new Map<string, HTMLCanvasElement>();
const SPRITE_SIZE = 128;

function getSprite(color: [number, number, number]): HTMLCanvasElement {
  const key = color.join(",");
  if (spriteMap.has(key)) return spriteMap.get(key)!;

  const c = document.createElement("canvas");
  c.width = SPRITE_SIZE;
  c.height = SPRITE_SIZE;
  const sctx = c.getContext("2d")!;
  const center = SPRITE_SIZE / 2;

  const grad = sctx.createRadialGradient(
    center, center, 0,
    center, center, center,
  );
  grad.addColorStop(0, `rgb(${color[0]}, ${color[1]}, ${color[2]})`);
  grad.addColorStop(0.4, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0.5)`);
  grad.addColorStop(1, `rgba(${color[0]}, ${color[1]}, ${color[2]}, 0)`);

  sctx.fillStyle = grad;
  sctx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE);

  spriteMap.set(key, c);
  return c;
}

/* ── Generation ──────────────────────────────────────────────── */

function generateGasParticles(isMobile: boolean): GasParticle[] {
  const armCount = isMobile ? GAS_PARTICLES_MOBILE : GAS_PARTICLES_DESKTOP;
  const bulgeCount = isMobile ? BULGE_GAS_MOBILE : BULGE_GAS_DESKTOP;
  const totalArms = NUM_MAJOR_ARMS + NUM_MINOR_ARMS;
  const totalWeight = NUM_MAJOR_ARMS + NUM_MINOR_ARMS * MINOR_ARM_DENSITY;
  const particles: GasParticle[] = [];

  // ── Arm gas particles ──
  for (let i = 0; i < armCount; i++) {
    const seed = i * 7 + 20000;

    const armRaw = seededRandom(seed);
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
    const theta = seededRandom(seed + 1) * 4 * Math.PI;

    const baseR = SPIRAL_A * Math.exp(SPIRAL_B * theta);
    const radialJitter = 1 + (seededRandom(seed + 2) - 0.5) * 0.3;
    const spiralR = baseR * radialJitter;
    if (spiralR > GALAXY_RADIUS) continue;

    const scatter = 0.015 + 0.08 * spiralR;
    const perpOffset = seededGaussian(seed + 3, seed + 4) * scatter;

    const baseAngle = theta + armPhase;
    const gx =
      spiralR * Math.cos(baseAngle) + perpOffset * -Math.sin(baseAngle);
    const gy =
      spiralR * Math.sin(baseAngle) + perpOffset * Math.cos(baseAngle);

    const actualR = Math.sqrt(gx * gx + gy * gy);

    // Cull using widest projection
    const { x, y } = galaxyToScreenCull(gx, gy);
    if (x < -0.5 || x > 1.5 || y < -0.5 || y > 1.5) continue;

    const distFromArm = Math.abs(perpOffset) / Math.max(scatter, 0.001);
    const densityFalloff = Math.max(0, 1 - distFromArm * 0.8);
    const noiseVal = noise(seed + 5);

    const alpha = r(0.008 + densityFalloff * noiseVal * 0.027, 4);
    const radius = r(30 + spiralR * 80 + seededRandom(seed + 6) * 20);

    particles.push({
      gx,
      gy,
      radius,
      alpha,
      color: colorByRadius(actualR),
    });
  }

  // ── Bulge gas ──
  for (let i = 0; i < bulgeCount; i++) {
    const seed = i * 7 + 30000;

    const rawR = Math.abs(seededGaussian(seed, seed + 1)) * 0.06;
    const galaxyR = Math.min(rawR, 0.15);
    const angle = seededRandom(seed + 2) * Math.PI * 2;

    const gx = galaxyR * Math.cos(angle);
    const gy = galaxyR * Math.sin(angle);

    const noiseVal = noise(seed + 3);
    const alpha = r(0.01 + noiseVal * 0.02, 4);
    const radius = r(25 + seededRandom(seed + 4) * 45);

    particles.push({
      gx,
      gy,
      radius,
      alpha,
      color: colorByRadius(galaxyR),
    });
  }

  return particles;
}

function generateCore(): CoreGlow[] {
  return [
    { x: 0.5, y: 0.5, radius: 400, alpha: 0.05, color: [235, 200, 175] },
    { x: 0.5, y: 0.5, radius: 600, alpha: 0.02, color: [215, 190, 185] },
  ];
}

/* ── Component ──────────────────────────────────────────────── */

export default function NebulaLayer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sizeRef = useRef({ w: 0, h: 0 });
  const particlesRef = useRef<GasParticle[]>([]);
  const coresRef = useRef<CoreGlow[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const isTouch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;

    particlesRef.current = generateGasParticles(isTouch);
    coresRef.current = generateCore();

    // Pre-warm sprite cache
    for (const p of particlesRef.current) {
      getSprite(p.color);
    }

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

    const observer = new ResizeObserver(() => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        resize();
        draw();
      }, RESIZE_DEBOUNCE_MS);
    });
    observer.observe(document.documentElement);

    // ── Draw function (called on scroll + resize, not perpetual rAF) ──
    function draw() {
      const { w, h } = sizeRef.current;
      if (w === 0 || h === 0) return;

      const scrollY = window.scrollY;
      const cosIncl = getCosIncl(scrollY);
      const scale = Math.max(w, h) / 1920;

      // Diagonal-based scale — ensures galaxy extends beyond all edges
      const uScale = Math.hypot(w, h) * 0.7;
      const offsetX = w / 2;
      const offsetY = h / 2;

      ctx!.clearRect(0, 0, w, h);

      // ── Additive blending ─────────────────────────────────
      ctx!.globalCompositeOperation = "lighter";

      // ── Draw gas particles from cached sprites ────────────
      const particles = particlesRef.current;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const sprite = getSprite(p.color);

        // Reproject from galaxy-plane to screen with dynamic inclination
        const py = p.gy * cosIncl;
        const nx = 0.5 + p.gx * COS_ORIENT - py * SIN_ORIENT;
        const ny = 0.5 + p.gx * SIN_ORIENT + py * COS_ORIENT;

        const cx = offsetX + (nx - 0.5) * uScale;
        const cy = offsetY + (ny - 0.5) * uScale;
        const rad = Math.max(15, p.radius * scale);

        ctx!.globalAlpha = p.alpha;
        ctx!.drawImage(sprite, cx - rad, cy - rad, rad * 2, rad * 2);
      }

      // ── Draw galactic core glow (dynamic elongation) ──────
      const cores = coresRef.current;
      for (let i = 0; i < cores.length; i++) {
        const c = cores[i];
        const cx = w / 2;
        const cy = h / 2;
        const rad = Math.max(40, c.radius * scale);
        const [ccr, ccg, ccb] = c.color;

        // Elongation responds to inclination
        const coreYScale = cosIncl;
        const coreXScale = 1.2 / cosIncl;

        ctx!.save();
        ctx!.translate(cx, cy);
        ctx!.rotate(-ORIENT_RAD);
        ctx!.scale(coreXScale, coreYScale);

        const grad = ctx!.createRadialGradient(0, 0, 0, 0, 0, rad);
        grad.addColorStop(0, `rgba(${ccr}, ${ccg}, ${ccb}, ${c.alpha})`);
        grad.addColorStop(
          0.2,
          `rgba(${ccr}, ${ccg}, ${ccb}, ${c.alpha * 0.5})`,
        );
        grad.addColorStop(
          0.5,
          `rgba(${ccr}, ${ccg}, ${ccb}, ${c.alpha * 0.15})`,
        );
        grad.addColorStop(1, `rgba(${ccr}, ${ccg}, ${ccb}, 0)`);

        ctx!.globalAlpha = 1;
        ctx!.fillStyle = grad;
        ctx!.fillRect(-rad, -rad, rad * 2, rad * 2);
        ctx!.restore();
      }

      // Reset
      ctx!.globalCompositeOperation = "source-over";
      ctx!.globalAlpha = 1;

    }

    // ── Scroll-driven redraw — only schedule a frame when scroll occurs ──
    let rafId = 0;
    let needsRedraw = false;

    function onScroll() {
      if (!needsRedraw) {
        needsRedraw = true;
        rafId = requestAnimationFrame(() => {
          needsRedraw = false;
          draw();
        });
      }
    }

    // Initial render
    draw();
    window.addEventListener("scroll", onScroll, { passive: true });

    // ── Pause when tab is hidden — redraw on return ─────────
    function onVisibilityChange() {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
        needsRedraw = false;
      } else {
        draw();
      }
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      observer.disconnect();
      clearTimeout(resizeTimeout);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[0]"
    />
  );
}
