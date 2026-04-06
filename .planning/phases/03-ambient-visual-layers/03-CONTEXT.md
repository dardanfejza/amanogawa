# Phase 3: Ambient Visual Layers - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

The constellation reveal, cursor spotlight, and floating particle orbs are all active and visually coherent with the starfield palette. Delivers: AMBI-01 (constellation lines), AMBI-02 (MST topology), AMBI-03 (spotlight glow), AMBI-04 (floating particles).

</domain>

<decisions>
## Implementation Decisions

### Constellation Lines
- 8-12 abstract constellation clusters scattered across viewport
- Silver/white lines at ~20% opacity — barely visible until cursor approaches
- Reveal radius: ~150px around cursor (requires deliberate exploration)
- Abstract clusters with seeded random + MST branching (not real constellations)

### Spotlight / Cursor Glow
- Color: silver-white (#C0C0C0 at ~8% opacity)
- Radius: ~200px radial gradient (ambient, not flashlight)
- Rendering: fixed overlay div with CSS radial-gradient (zero Canvas cost, same as horsecock)
- Constant intensity — does not vary with scroll position

### Floating Particle Orbs
- 20-25 orbs with CSS-animated divs and seeded positions (SSR-safe, no Canvas needed)
- Movement: slow drift with sine-wave paths (dreamy, contemplative)
- Subtle parallax offset via useScroll for depth
- Silver/white tones matching celestial palette

### Claude's Discretion
- Exact constellation cluster positions and star count per cluster
- Orb size range and animation duration values
- Constellation line thickness
- Glow falloff curve

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/Constellations.tsx — MST/Prim's algorithm, cursor proximity lerp, touch detection
- Reference: ../project_horsecock/src/components/Spotlight.tsx — cursor glow overlay pattern
- Reference: ../project_horsecock/src/components/Particles.tsx — floating orb pattern with seeded positions
- Seeded PRNG from Phase 1 (lib/random.ts)

### Established Patterns
- Background layers: fixed positioning, pointer-events-none, z-[0-2]
- Canvas components: "use client" leaf components
- Touch detection: disable cursor effects on touch devices

### Integration Points
- All three components are JSX siblings in page.tsx alongside the starfield canvas
- Z-index: constellations and spotlight layer above starfield, below main content
- Uses design tokens from Phase 1 for silver/white colors

</code_context>

<specifics>
## Specific Ideas

- Constellation lines should use the same seeded PRNG as the starfield for positional consistency
- The spotlight and constellations are both cursor-driven — ensure they complement rather than compete visually
- On mobile (touch), constellations show at low passive opacity since there's no cursor to reveal them

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
