# Phase 2: Generative Starfield - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

The full-viewport Canvas 2D Milky Way — the site's primary visual identity — renders correctly at all screen densities, adapts particle count for mobile, and responds to parallax scroll and mouse tilt. This phase delivers: HERO-01 (starfield), HERO-02 (river band), HERO-05 (parallax), HERO-06 (tilt), HERO-07 (adaptive particles).

</domain>

<decisions>
## Implementation Decisions

### Starfield & Milky Way Band
- Band orientation: diagonal ~30-40 degrees across the canvas (classic night sky angle)
- Star density: ~200 background stars + ~600 band stars (reduce 50% on touch devices)
- Star appearance: varied — 2-3 size classes with subtle twinkle (opacity oscillation)
- Band glow: yes, subtle CSS radial-gradient overlay behind the canvas for nebula depth (zero Canvas cost)

### Parallax & Mouse Interaction
- 3 parallax depth layers: far stars (slow), mid stars (medium), band stars (anchored)
- Mouse tilt: ±5 degrees max with spring physics (same as horsecock, disabled on touch)
- Band glow shifts slightly on parallax for depth reinforcement
- Starfield is fixed position — stays behind all content as user scrolls (sky is always there)

### Mobile & Performance
- Touch detection → halve particle count (same pattern as horsecock Constellations.tsx)
- Canvas resize: ResizeObserver + debounce (handles orientation change)
- No gyroscope/device orientation tilt on mobile — skip it (jarring, permission prompts)
- Adaptive frame budget: skip frames if delta > 32ms for graceful degradation

### Claude's Discretion
- Exact star size values and twinkle speed
- Canvas DPR scaling implementation details
- Specific Gaussian distribution parameters for band density
- RAF loop structure and cleanup

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/Constellations.tsx — Canvas 2D + RAF + DPR + seeded PRNG + touch detection pattern
- Seeded PRNG utility from Phase 1 (lib/random.ts)

### Established Patterns
- Canvas components are "use client" leaf components
- Background layers use fixed positioning with pointer-events-none
- Z-index contract: background layers z-[0-2], main content z-10

### Integration Points
- Canvas element sits as a sibling to <main> in page.tsx (same as horsecock)
- Uses design tokens from Phase 1 for silver/white colors
- Uses seeded PRNG from Phase 1 for reproducible star positions

</code_context>

<specifics>
## Specific Ideas

- The Milky Way should feel like a "river of stars" — not a uniform scatter but a distinct luminous band
- Two-layer approach: sparse background stars everywhere + dense concentration along the diagonal band
- Reference the horsecock Constellations.tsx for the RAF/Canvas pattern but adapt for starfield rendering

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
