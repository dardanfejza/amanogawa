"use client";

import { seededRandom, r } from "@/lib/random";

/* ── Particle data (deterministic, generated once) ─────────── */

const PARTICLE_COUNT = 22; // 20-25 range

const particles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
  width: r(seededRandom(i * 6 + 1) * 2.5 + 1), // 1-3.5px
  height: r(seededRandom(i * 6 + 2) * 2.5 + 1),
  left: r(seededRandom(i * 6 + 3) * 100), // % position
  top: r(seededRandom(i * 6 + 4) * 100),
  duration: r(seededRandom(i * 6 + 5) * 18 + 12), // 12-30s — slow drift
  delay: r(seededRandom(i * 6 + 6) * 18), // stagger start
}));

/* ── Component ────────────────────────────────────────────────── */

export default function Particles() {
  return (
    <div
      className="fixed inset-0 overflow-hidden pointer-events-none z-0"
      aria-hidden="true"
    >
      {particles.map((p, i) => (
        <div
          key={i}
          className="absolute rounded-full bg-silver/20"
          style={{
            width: `${p.width}px`,
            height: `${p.height}px`,
            left: `${p.left}%`,
            top: `${p.top}%`,
            animation: `float ${p.duration}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
