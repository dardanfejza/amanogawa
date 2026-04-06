# Phase 1: Foundation & Design System - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning
**Mode:** Auto-generated (infrastructure phase — discuss skipped)

<domain>
## Phase Boundary

The working Next.js app skeleton exists with all shared utilities and design conventions in place so every subsequent component can build on a stable, consistent base. This includes: project scaffolding (Next.js 16 + React 19 + Tailwind CSS 4 + Motion + Supabase), dark celestial color palette via CSS custom properties, design tokens, seeded PRNG utility for SSR-safe random values, responsive layout foundation, and Japanese + Latin typography system (Shippori Mincho + Inter with preload:false for CJK).

</domain>

<decisions>
## Implementation Decisions

### Claude's Discretion
All implementation choices are at Claude's discretion — pure infrastructure phase. Use ROADMAP phase goal, success criteria, and reference project (project_horsecock) conventions to guide decisions.

Key references:
- Stack: Next.js 16.2.1, React 19.2.4, Tailwind CSS 4, Motion 12.38.0, Supabase JS 2.100.1
- Palette: Silver/white/gray on deep black (NOT gold — that's horsecock)
- Fonts: Shippori Mincho (display/Japanese) + Inter (body/UI), preload:false for CJK
- PRNG: Seeded LCG pattern (Math.sin(seed) * 10000) for SSR hydration safety

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference project at ../project_horsecock has identical stack — can reference patterns

### Established Patterns
- No existing code in this project yet (greenfield)

### Integration Points
- N/A — this is the foundation phase

</code_context>

<specifics>
## Specific Ideas

No specific requirements — infrastructure phase. Refer to ROADMAP phase description and success criteria.

</specifics>

<deferred>
## Deferred Ideas

None — infrastructure phase.

</deferred>
