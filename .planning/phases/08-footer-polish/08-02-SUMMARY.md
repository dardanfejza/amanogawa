---
phase: 08-footer-polish
plan: 02
subsystem: accessibility
tags: [reduced-motion, wcag, canvas, animation, a11y]
dependency_graph:
  requires: [08-01]
  provides: [reduced-motion-support]
  affects:
    - src/components/Starfield.tsx
    - src/components/Constellations.tsx
    - src/components/Hero.tsx
    - src/components/RevealSection.tsx
    - src/app/globals.css
tech_stack:
  added: []
  patterns: [useReducedMotion hook, matchMedia RAF guard, CSS animation-play-state paused]
key_files:
  created: []
  modified:
    - src/components/Starfield.tsx
    - src/components/Constellations.tsx
    - src/components/Hero.tsx
    - src/components/RevealSection.tsx
    - src/app/globals.css
decisions:
  - "RAF loop guard placed at end of draw() body — draws exactly one static frame on initial kick, then stops rescheduling"
  - "Hero uses initial=false (not initial={{ opacity:1 }}) to skip Motion entrance entirely"
  - "RevealSection renders a plain <div> (not motion.div) when reduced motion active — zero animation overhead"
  - ".marquee-track CSS rule is belt-and-suspenders; the broad * rule already halts it, but class-level specificity future-proofs against rule relaxation"
metrics:
  duration: ~5min
  completed: 2026-04-07
  completed_plans: 2
  completed_tasks: 1
  files_changed: 5
---

# Phase 08 Plan 02: prefers-reduced-motion Audit Summary

Full WCAG 2.1 SC 2.3.3 compliance — all animated components honour the OS reduce-motion preference with zero residual animation.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Pause Canvas RAF loops and Motion animations under reduced motion | 9225927 | Starfield.tsx, Constellations.tsx, Hero.tsx, RevealSection.tsx, globals.css |

## What Was Built

**Starfield.tsx** — Added guard at end of `draw()`:
```typescript
if (!prefersReducedMotion) {
  rafRef.current = requestAnimationFrame(draw);
}
```
The initial `requestAnimationFrame(draw)` kick still fires, rendering one static frame of stars. The loop then exits — stars remain visible, twinkle stops.

**Constellations.tsx** — Same pattern applied to the `draw()` function's final line. On touch devices, `opacitiesRef.current.fill(0.06)` ensures constellation stars are faintly visible in the static frame.

**Hero.tsx** — Imported `useReducedMotion` from `motion/react`:
```typescript
const shouldReduceMotion = useReducedMotion();
// initial={false} skips the entrance — element starts in final visible state
// transition={{ duration: 0 }} ensures any triggered transitions are instant
```

**RevealSection.tsx** — Conditional render path: when `shouldReduceMotion` is true, returns `<div className={className}>{children}</div>` directly. All sections are immediately visible on page load — no blur, no translate, no fade.

**globals.css** — Added inside `@media (prefers-reduced-motion: reduce)`:
```css
.marquee-track {
  animation-play-state: paused !important;
}
```
Belt-and-suspenders alongside the existing `* { animation-duration: 0.01ms !important }` rule.

## Decisions Made

- `initial={false}` chosen over `initial={{ opacity: 1, scale: 1 }}` for Hero — Motion treats `false` as "no initial state", which is semantically cleaner and avoids any layout shift
- RevealSection renders a plain `<div>` rather than `motion.div` with instant transitions — eliminates the Motion runtime overhead entirely for reduced-motion users
- RAF guard positioned after drawing is complete (not before) — guarantees one visible static frame always renders before the loop exits

## Deviations from Plan

None — plan executed exactly as written. The checkpoint (human-verify) was auto-approved per execution instructions.

## Known Stubs

None.

## Threat Flags

None — no new network endpoints, auth paths, file access, or schema changes introduced.

## Self-Check: PASSED

- [x] Starfield.tsx contains `if (!prefersReducedMotion) { rafRef.current = requestAnimationFrame(draw); }`
- [x] Constellations.tsx contains same RAF guard pattern
- [x] Hero.tsx imports useReducedMotion and uses conditional initial/transition props
- [x] RevealSection.tsx returns plain div when shouldReduceMotion is true
- [x] globals.css contains `.marquee-track { animation-play-state: paused !important; }` inside reduced motion block
- [x] Commit 9225927 exists
- [x] TypeScript compiles clean (npx tsc --noEmit: no output)
