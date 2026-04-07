---
phase: 08-footer-polish
plan: 01
subsystem: ui-components
tags: [marquee, footer, animation, i18n, layout]
dependency_graph:
  requires: [07-01, 06-01]
  provides: [Marquee, Footer]
  affects: [src/app/page.tsx, src/app/globals.css]
tech_stack:
  added: []
  patterns: [dual-span seamless marquee loop, server component footer, CustomEvent lang-change]
key_files:
  created:
    - src/components/Marquee.tsx
    - src/components/Footer.tsx
  modified:
    - src/app/globals.css
    - src/app/page.tsx
decisions:
  - "Footer year is hard-coded '2026' (not new Date().getFullYear()) per plan spec"
  - "Marquee uses dual-span technique: two identical spans inside one scrolling div, translateX(-50%) creates seamless loop"
  - "marquee-track CSS class added to inner div for prefers-reduced-motion targeting in Plan 08-02"
metrics:
  duration: ~4min
  completed: 2026-04-07
  completed_plans: 2
  completed_tasks: 2
  files_changed: 4
---

# Phase 08 Plan 01: Marquee and Footer Components Summary

Language-aware horizontal marquee strip and minimal copyright footer wired into the page layout below the email signup.

## Tasks Completed

| # | Task | Commit | Files |
|---|------|--------|-------|
| 1 | Marquee component + @keyframes | 6b695d8 | Marquee.tsx, globals.css |
| 2 | Footer component + page.tsx wiring | 6b695d8 | Footer.tsx, page.tsx |

## What Was Built

**Marquee.tsx** — "use client" component that:
- Initializes `langCode` from `localStorage.getItem("amanogawa-lang")` on mount
- Listens for `lang-change` CustomEvent on `window`, updates state from `event.detail`
- Calls `getUiStrings(langCode).marquee` to get the translated text (already includes trailing ` · ` separator)
- Renders an `overflow-hidden` outer div with `border-y border-white/5 py-3`
- Inner scrolling div has class `marquee-track` (for reduced-motion CSS targeting) and `animation: marquee-scroll 60s linear infinite`
- Two `<span>` children: first with text, second `aria-hidden="true"` with same text — the dual-span technique

**Footer.tsx** — plain server component:
- Single `<footer>` with `py-8 px-4 text-center`
- `<p>` with `font-body text-xs text-silver-dark/40 tracking-widest`
- Hard-coded `&copy; 2026 amanogawa` — no dynamic year

**globals.css** — added `@keyframes marquee-scroll`:
```css
@keyframes marquee-scroll {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
```
The -50% works because both spans total 200% of the text width — exactly one full text repetition scrolls through per cycle.

**page.tsx** — replaced the `RevealSection > footer` placeholder with `<Marquee />` and `<Footer />` directly in `<main>` (no RevealSection wrapper — always visible).

## Decisions Made

- Year hard-coded as 2026 per plan specification (not dynamic)
- `marquee-track` class added to inner animated div for CSS specificity in Plan 08-02's reduced-motion rule
- No `repeat()` call on the marquee text — the translation strings already include a trailing ` · ` separator making them suitable for seamless concatenation across both spans

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — all data is wired. Marquee reads live from `ui-translations.ts` via `getUiStrings()`. Footer is static intentionally.

## Self-Check: PASSED

- [x] src/components/Marquee.tsx exists
- [x] src/components/Footer.tsx exists
- [x] globals.css contains `@keyframes marquee-scroll`
- [x] page.tsx imports and uses Marquee and Footer without RevealSection wrappers
- [x] Commit 6b695d8 exists
- [x] TypeScript compiles clean (npx tsc --noEmit: no output)
