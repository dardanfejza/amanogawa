---
phase: 05-definition-section
plan: 02
subsystem: ui
tags: [react, motion, animation, dictionary, tanabata, typography]

requires:
  - phase: 01-foundation-design-system
    provides: Design tokens (silver palette), font setup (Shippori Mincho + Inter), CSS shimmer animation
  - phase: 04-hero-section
    provides: RevealSection wrapper for scroll-triggered entrance
  - phase: 05-definition-section plan 01
    provides: Typewriter component for character-by-character text reveal
provides:
  - Definition component with dictionary layout, letter-stagger reveal, and silver shimmer
  - Poetic Tanabata definition text (~180 words)
  - Etymology line with Orihime/Vega and Hikoboshi/Altair references
  - AnimatePresence crossfade structure ready for Phase 6 language system
  - CustomEvent("lang-change") listener with localStorage persistence
  - text-glow CSS utility class
affects: [06-language-system]

tech-stack:
  added: []
  patterns: [letter-stagger spring animation, AnimatePresence language crossfade, CustomEvent language bus]

key-files:
  created: [src/components/Definition.tsx]
  modified: [src/app/page.tsx, src/app/globals.css]

key-decisions:
  - "Unicode escape sequences for interpuncts/kanji/IPA in JSX (valid JS, renders correctly)"
  - "Silver shimmer reuses existing .text-shimmer class from globals.css"
  - "No definition number prefix (unlike horsecock) — single meaning"
  - "Lang state typed as string (not Translation object) — Phase 6 will add full type"

patterns-established:
  - "Dictionary header pattern: word > kanji > pronunciation + POS > divider > body > etymology"
  - "Language event listener: CustomEvent('lang-change') on window with localStorage persistence"
  - "First-view-only animation: hasInteracted state controls typewriter vs instant display"

requirements-completed: [DEFN-01, DEFN-02, DEFN-03, DEFN-05, DEFN-06]

duration: 3min
completed: 2026-04-06
---

# Phase 5 Plan 2: Definition Component & Page Integration Summary

**Dictionary-style definition with spring-stagger letter reveal, silver shimmer, ~180-word Tanabata poetic text, etymology line, and AnimatePresence crossfade**

## Performance

- **Duration:** 3 min
- **Started:** 2026-04-06T15:14:53Z
- **Completed:** 2026-04-06T15:18:00Z
- **Tasks:** 3
- **Files modified:** 3

## Accomplishments
- Created full Definition component with dictionary layout (word, kanji, pronunciation, POS, definition, etymology)
- Letter-by-letter title reveal with 50ms spring stagger, transitions to silver shimmer after 1.2s
- ~180-word poetic definition weaving Tanabata mythology (Orihime/Vega, Hikoboshi/Altair, celestial river)
- Etymology line with Tanabata festival context and visual separator
- AnimatePresence mode="wait" crossfade ready for Phase 6 language switching
- Replaced static placeholder in page.tsx with Definition component
- Added text-glow CSS utility with silver palette

## Task Commits

1. **Task 1: Create Definition component** - `a899cde` (feat)
2. **Task 2: Update page.tsx** - `e2c2f9b` (feat)
3. **Task 3: Add text-glow CSS** - `677e935` (style)

## Files Created/Modified
- `src/components/Definition.tsx` - Full definition section with animations and language event listener
- `src/app/page.tsx` - Replaced placeholder with Definition component, added import
- `src/app/globals.css` - Added .text-glow utility class with silver palette

## Decisions Made
- Used Unicode escape sequences (\u00B7, \u5929, etc.) for interpuncts, kanji, and IPA in JSX — valid JavaScript, renders correctly at runtime
- Typed language state as simple string rather than Translation object — Phase 6 will introduce the full type when translations data file is created
- No definition number prefix (horsecock uses "1" prefix for first definition) — amanogawa has a single meaning

## Deviations from Plan

None - plan executed exactly as written.

## Issues Encountered
None

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Definition section complete with all animated reveals
- Language event listener ready for Phase 6 to dispatch CustomEvent("lang-change")
- AnimatePresence crossfade structure in place for language switching
- Phase 6 needs to: create translations data file, implement language picker, dispatch events

## Self-Check: PASSED

---
*Phase: 05-definition-section*
*Completed: 2026-04-06*
