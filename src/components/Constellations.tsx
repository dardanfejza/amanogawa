"use client";

import { useEffect, useRef } from "react";
import { seededRandom, r } from "@/lib/random";

/* ── Constellation generation ─────────────────────────────────── */

type Star = { x: number; y: number; size: number }; // x/y: % of viewport
type Constellation = {
  stars: Star[];
  lines: [number, number][];
  cx: number;
  cy: number;
};

const CONSTELLATION_COUNT = 10; // 8-12 range, 10 is a good middle
const REVEAL_RADIUS = 150; // px — cursor reveal radius
const LERP_SPEED = 0.06;
const MAX_OPACITY = 0.2; // silver/white at ~20% opacity
const SILVER = [192, 192, 208] as const; // matches --silver

/** Bias X positions toward viewport edges to avoid cluttering center content */
function biasedX(seed: number): number {
  const raw = seededRandom(seed) * 100;
  if (raw > 30 && raw < 70) {
    return raw < 50 ? r(raw - 20) : r(raw + 20);
  }
  return r(raw);
}

function generateConstellations(): Constellation[] {
  const constellations: Constellation[] = [];

  for (let c = 0; c < CONSTELLATION_COUNT; c++) {
    const baseSeed = c * 100;
    const starCount = Math.floor(seededRandom(baseSeed) * 4) + 4; // 4-7 stars per cluster
    const stars: Star[] = [];

    // Cluster center — X biased to edges, Y spread across full page height
    const clusterX = biasedX(baseSeed + 1);
    const clusterY = r(seededRandom(baseSeed + 2) * 100);

    for (let s = 0; s < starCount; s++) {
      const seed = baseSeed + 10 + s * 3;
      stars.push({
        x: r(clusterX + (seededRandom(seed) - 0.5) * 16),
        y: r(clusterY + (seededRandom(seed + 1) - 0.5) * 12),
        size: r(seededRandom(seed + 2) * 1.0 + 0.8),
      });
    }

    // MST via Prim's algorithm — produces natural branching
    const lines: [number, number][] = [];
    const inTree = new Set<number>([0]);
    while (inTree.size < stars.length) {
      let bestDist = Infinity;
      let bestEdge: [number, number] = [0, 0];
      for (const a of inTree) {
        for (let b = 0; b < stars.length; b++) {
          if (inTree.has(b)) continue;
          const dx = stars[a].x - stars[b].x;
          const dy = stars[a].y - stars[b].y;
          const dist = dx * dx + dy * dy;
          if (dist < bestDist) {
            bestDist = dist;
            bestEdge = [a, b];
          }
        }
      }
      lines.push(bestEdge);
      inTree.add(bestEdge[1]);
    }

    // Centroid
    const cx = r(stars.reduce((sum, s) => sum + s.x, 0) / stars.length);
    const cy = r(stars.reduce((sum, s) => sum + s.y, 0) / stars.length);

    constellations.push({ stars, lines, cx, cy });
  }

  return constellations;
}

const constellations = generateConstellations();

/* ── Component ────────────────────────────────────────────────── */

export default function Constellations() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -9999, y: -9999 });
  const opacitiesRef = useRef(new Float32Array(CONSTELLATION_COUNT));
  const rafRef = useRef(0);
  const isTouchRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Touch detection — disable cursor-reveal on touch devices
    function handleTouch() {
      isTouchRef.current = true;
      // On touch: show all constellations at a faint base opacity
      opacitiesRef.current.fill(0.06);
    }

    // Check upfront
    const isTouch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      isTouchRef.current = true;
      opacitiesRef.current.fill(0.06);
    }
    window.addEventListener("touchstart", handleTouch, { once: true });

    // Mouse tracking
    function handleMouse(e: MouseEvent) {
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    }
    window.addEventListener("mousemove", handleMouse, { passive: true });

    // Sizing
    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas!.width = window.innerWidth * dpr;
      canvas!.height = window.innerHeight * dpr;
      canvas!.style.width = `${window.innerWidth}px`;
      canvas!.style.height = `${window.innerHeight}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Reduced motion
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // Render loop
    function draw() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const pageH = document.documentElement.scrollHeight;
      const scrollY = window.scrollY;
      ctx!.clearRect(0, 0, w, h);
      const now = prefersReducedMotion ? 0 : Date.now();

      for (let c = 0; c < constellations.length; c++) {
        // On touch, only render every other constellation for performance
        if (isTouchRef.current && c % 2 !== 0) continue;

        const { stars, lines, cx, cy } = constellations[c];
        const cxPx = (cx / 100) * w;
        const cyPx = (cy / 100) * pageH - scrollY;

        // Skip constellations far off-screen
        if (cyPx < -300 || cyPx > h + 300) continue;

        // Target opacity based on mouse distance (skip on touch — stays at base)
        if (!isTouchRef.current) {
          const dx = mouseRef.current.x - cxPx;
          const dy = mouseRef.current.y - cyPx;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const target = Math.max(
            0,
            Math.min(MAX_OPACITY, 1 - dist / REVEAL_RADIUS)
          );
          opacitiesRef.current[c] +=
            (target - opacitiesRef.current[c]) * LERP_SPEED;
        }
        const lineAlpha = opacitiesRef.current[c];

        // Draw lines
        if (lineAlpha > 0.005) {
          ctx!.strokeStyle = `rgba(${SILVER[0]}, ${SILVER[1]}, ${SILVER[2]}, ${lineAlpha})`;
          ctx!.lineWidth = 0.6;
          ctx!.beginPath();
          for (const [a, b] of lines) {
            const ax = (stars[a].x / 100) * w;
            const ay = (stars[a].y / 100) * pageH - scrollY;
            const bx = (stars[b].x / 100) * w;
            const by = (stars[b].y / 100) * pageH - scrollY;
            ctx!.moveTo(ax, ay);
            ctx!.lineTo(bx, by);
          }
          ctx!.stroke();
        }

        // Draw star dots (small circles with subtle twinkle)
        for (let s = 0; s < stars.length; s++) {
          const star = stars[s];
          const sx = (star.x / 100) * w;
          const sy = (star.y / 100) * pageH - scrollY;
          const twinkle = 0.12 + 0.06 * Math.sin(now * 0.001 + c * 7 + s * 3);
          const starAlpha = twinkle + lineAlpha * 0.6;

          ctx!.fillStyle = `rgba(${SILVER[0]}, ${SILVER[1]}, ${SILVER[2]}, ${starAlpha})`;
          ctx!.beginPath();
          ctx!.arc(sx, sy, star.size, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafRef.current = requestAnimationFrame(draw);
      }
    }
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("mousemove", handleMouse);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[2]"
    />
  );
}
