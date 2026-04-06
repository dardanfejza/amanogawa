---
phase: "06"
plan: "02"
subsystem: language-system
tags: [language-picker, translations, rtl, localstorage, customevent, accessibility]
dependency_graph:
  requires: [06-01]
  provides: [LANG-01, LANG-02, LANG-03, LANG-04, LANG-05, LANG-06]
  affects: [Definition.tsx, translations.ts, ui-translations.ts]
tech_stack:
  added: []
  patterns:
    - Half-clipped trigger button with clipPath inset(0 0 40% 0)
    - AnimatePresence for dropdown enter/exit animation
    - CustomEvent('lang-change') dispatch on window for cross-component sync
    - localStorage with key 'amanogawa-lang' for persistence
    - dir={displayDir} attribute for RTL language support
key_files:
  created: []
  modified:
    - src/components/Definition.tsx
decisions:
  - "Use silver/white color palette (bg-silver/10, text-silver, focus:border-silver/30) instead of horsecock's gold"
  - "Dropdown background #0A0A12 (deeper than horsecock's #14141E) to match amanogawa's deeper black aesthetic"
  - "Restore enTranslation from translations array (find code==='en') rather than hardcoded constants"
metrics:
  duration_minutes: 12
  completed_date: "2026-04-06"
  tasks_completed: 1
  tasks_total: 1
  files_changed: 1
---

# Phase 06 Plan 02: Language Picker Integration Summary

Language picker with searchable dropdown, localStorage persistence, CustomEvent bus, and RTL direction support fully integrated into Definition.tsx using 30-language translation data.

## What Was Built

The Definition component now renders translated definition text for 30+ languages via a discoverable but unobtrusive language picker UI:

- Half-clipped trigger button (clipPath: inset 0 0 40%) in bottom-right shows current language's nativeName
- Animated dropdown panel (dark bg-[#0A0A12], w-72) appears above the trigger with AnimatePresence
- Search input auto-focuses on open, filters languages by name or nativeName case-insensitively
- Each language row shows flag emoji, English name, and native script name
- Selecting a language updates text display, saves to localStorage, and dispatches CustomEvent('lang-change')
- English selection removes localStorage entry and resets state
- RTL languages (Arabic, Hebrew, Persian, Urdu) drive dir={displayDir} on both definition body and origin elements
- AnimatePresence mode="wait" with key={lang?.code ?? "en"} creates crossfade transitions between languages
- Outside-click dismisses picker via mousedown listener on document

## Tasks

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add language picker UI and translation integration to Definition.tsx | e50010f | src/components/Definition.tsx |

## Deviations from Plan

None - plan executed exactly as written. The Definition.tsx already had the correct structure from prior phase 5 work; this plan added the full language picker integration over that base. All acceptance criteria met on first attempt.

## Verification Results

1. `npx tsc --noEmit` - PASSED (no errors)
2. `npm run build` - PASSED (Compiled successfully in 2.6s)
3. `grep "translations"` - CONFIRMS import from @/data/translations
4. `grep "lang-change"` - CONFIRMS both addEventListener and dispatchEvent
5. `grep "clipPath"` - CONFIRMS inset(0 0 40% 0) on trigger button
6. `grep "displayDir"` - CONFIRMS dir={displayDir} on two elements
7. `grep "STORAGE_KEY\|amanogawa-lang"` - CONFIRMS localStorage key and all operations

## Known Stubs

None. All language data is wired from real translation data (translations.ts). The picker displays actual translated text immediately on language selection.

## Threat Flags

None. No new network endpoints, auth paths, or trust boundaries introduced. localStorage access is client-side only. CustomEvent remains within the same window context.

## Self-Check: PASSED

- [x] src/components/Definition.tsx exists and is modified
- [x] Commit e50010f exists in git log
- [x] TypeScript compilation passes
- [x] Production build succeeds
- [x] All 6 acceptance criteria verified via grep
