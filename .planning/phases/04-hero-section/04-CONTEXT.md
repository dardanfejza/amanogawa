# Phase 4: Hero Section - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

The hero section has entrance animations, a scroll indicator, and all scrollable content sections reveal as the user scrolls down. Delivers: HERO-03 (entrance animation), HERO-04 (scroll indicator), AMBI-05 (scroll-triggered section reveals).

</domain>

<decisions>
## Implementation Decisions

### Hero Entrance
- Entrance: fade + scale (0.9→1.0) over 1.2s ease-out (same as horsecock)
- Background layers stagger: starfield fades in over 2s, particles stagger after — layered reveal
- Scroll indicator: pill shape with animated dot, appears after 1.5s delay

### Scroll-Triggered Reveals
- Reveal animation: opacity 0→1 + y 20px→0 + blur 4px→0 (same as horsecock)
- Trigger margin: -50px (fires slightly before section enters view)
- Thin dividers between sections: static, not animated
- All reveals fire once (once: true) — no re-animation on scroll back

### Claude's Discretion
- Exact animation easing curves
- Scroll indicator bounce animation timing
- Stagger delay values between background layers

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/Hero.tsx — entrance animation pattern with Motion
- Motion's whileInView, initial/animate, viewport props

### Established Patterns
- Motion initial={{ opacity: 0, y: 20, filter: "blur(4px)" }} whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
- viewport={{ once: true, margin: "-50px" }}

### Integration Points
- Hero wraps the main content area in page.tsx
- Scroll indicator positioned absolute bottom of hero section
- Section reveals applied to Definition, EmailSignup wrapper divs

</code_context>

<specifics>
## Specific Ideas

No specific requirements — standard Motion animation patterns proven in horsecock.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
