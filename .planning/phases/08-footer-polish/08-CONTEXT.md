# Phase 8: Footer & Polish - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

The site is complete — the marquee, footer, and prefers-reduced-motion support are in place and the full experience is verified on a reduced-motion OS setting. Delivers: FOOT-01 (marquee), FOOT-02 (footer), FOOT-03 (reduced motion).

</domain>

<decisions>
## Implementation Decisions

### Marquee & Footer
- Marquee text: thematic phrase repeating — "天の川 · river of heaven · amanogawa" in current language
- Marquee speed: slow (~60s for full cycle) — contemplative, not distracting
- Footer: minimal "© 2026 amanogawa" on one line — clean, nothing more
- Marquee is language-aware — text updates when language changes via CustomEvent

### Reduced Motion (prefers-reduced-motion)
- Canvas RAF loops: pause (show static frame)
- Motion animations: skip (elements appear in final state instantly)
- Marquee: stops scrolling (shows static text)
- Page remains fully readable — only motion is removed, not content

### Claude's Discretion
- Marquee duplicate content technique for seamless loop
- Exact footer styling and spacing
- How to detect and apply prefers-reduced-motion (CSS media query + JS matchMedia)
- Marquee translation data structure

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/Marquee.tsx — marquee implementation
- Reference: ../project_horsecock/src/components/Footer.tsx — minimal footer

### Established Patterns
- CSS animation: marquee Xs linear infinite with duplicate content span
- Language-aware via CustomEvent listener
- Footer as last element in <main>

### Integration Points
- Marquee sits between EmailSignup and Footer in page.tsx
- Listens for lang-change CustomEvent
- Reduced motion affects: StarfieldCanvas, Constellations, Particles, Spotlight, all Motion animations, Marquee

</code_context>

<specifics>
## Specific Ideas

- Marquee text separator should be " · " (middle dot) — clean typographic separator
- For reduced motion, use both CSS @media (prefers-reduced-motion: reduce) and JS window.matchMedia for Canvas components
- The footer should use silver/gray text at low opacity — barely there, not competing

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
