---
phase: 07-email-signup-backend
plan: 01
subsystem: email-signup
tags: [email, signup, framer-motion, supabase, silver, magnetic-button, language-aware]
dependency_graph:
  requires:
    - src/lib/supabase.ts
    - src/data/ui-translations.ts
    - src/components/RevealSection.tsx
    - src/app/globals.css (input-focus-glow, pulse-silver)
  provides:
    - src/components/EmailSignup.tsx
    - pulse-silver animation in globals.css
  affects:
    - src/app/page.tsx (placeholder replaced)
tech_stack:
  added: []
  patterns:
    - Magnetic button with framer-motion useSpring (stiffness:200, damping:20)
    - CustomEvent lang-change listener for real-time language updates
    - isDuplicate boolean for distinct 23505 duplicate email UX path
    - Client-side email regex validation before any network call
key_files:
  created:
    - src/components/EmailSignup.tsx
  modified:
    - src/app/globals.css
    - src/app/page.tsx
decisions:
  - isDuplicate boolean used (not setSubmitted alone) so "Already subscribed." state is unambiguous from normal success
  - STORAGE_KEY set to "amanogawa-lang" matching project identity
  - pulse-silver appended to globals.css without modifying any existing rules
metrics:
  duration_minutes: 1
  completed_date: "2026-04-07"
  tasks_completed: 3
  files_changed: 3
---

# Phase 07 Plan 01: EmailSignup Component Summary

**One-liner:** Silver-themed email signup component with magnetic button (120px/0.3x), input-focus-glow, isDuplicate duplicate handling, and real-time lang-change support — wired into page.tsx replacing the Phase 7 placeholder.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Add pulse-silver keyframe to globals.css | a59d258 | src/app/globals.css |
| 2 | Create EmailSignup component | 9a1273f | src/components/EmailSignup.tsx |
| 3 | Wire EmailSignup into page.tsx | a16201a | src/app/page.tsx |

## What Was Built

### src/app/globals.css
- Appended `@keyframes pulse-silver` — silver rgba box-shadow pulse at 3s ease-in-out infinite
- Appended `.pulse-silver` utility class
- Zero gold references exist in the file

### src/components/EmailSignup.tsx (147 lines)
- `"use client"` component with full form lifecycle (idle → loading → submitted/error)
- STORAGE_KEY: `"amanogawa-lang"` for localStorage lang persistence
- Language-aware: reads localStorage on mount, listens to `CustomEvent("lang-change")` for real-time updates
- "STAY INFORMED" label: `text-xs tracking-[0.3em] uppercase text-silver/70 font-body`
- Form layout: `flex flex-col sm:flex-row gap-3` — stacked mobile, horizontal desktop
- Input: `input-focus-glow` class applies silver glow animation on focus (rule from globals.css)
- Magnetic button: `useSpring` x/y with stiffness:200, damping:20; threshold:120px, multiplier:0.3; touch-guarded
- Button style: all silver equivalents (`bg-silver/10`, `border-silver/30`, `text-silver`, `hover:bg-silver/20`)
- Button animation: `pulse-silver 3s ease-in-out infinite` via inline style prop
- `handleSubmit`: client-side regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` before any network call (T-07-01 mitigation)
- `isDuplicate` boolean: 23505 code sets both `isDuplicate(true)` and `setSubmitted(true)` — shows "Already subscribed." in text-silver/50 instead of followUp
- Success state: `motion.div` with `initial={{opacity:0,y:8}}` `animate={{opacity:1,y:0}}` `transition={{duration:0.5}}`
- Error state: `text-red-400 text-xs` below form
- Loading state: button disabled + "Sending…" text

### src/app/page.tsx
- Added `import EmailSignup from "@/components/EmailSignup"`
- Replaced "Signup placeholder" RevealSection with `<EmailSignup />` inside RevealSection
- All other sections (Hero, Definition, dividers, footer) unchanged

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — EmailSignup is fully wired to `supabase.from("signups").insert(...)`. The Supabase project and credentials are pending Plan 02. The component will attempt the insert and the call will fail with a connection error until `.env.local` is populated with real credentials. This is expected and documented in Plan 02.

## Threat Flags

None — all new surface (anon insert, email validation, lang field) was already modeled in the plan's `<threat_model>`. No unmodeled trust boundaries introduced.

## Self-Check

- [x] `src/components/EmailSignup.tsx` — created, 147 lines
- [x] `src/app/globals.css` — pulse-silver appended
- [x] `src/app/page.tsx` — EmailSignup wired, placeholder removed
- [x] `a59d258` — globals.css commit exists
- [x] `9a1273f` — EmailSignup component commit exists
- [x] `a16201a` — page.tsx wiring commit exists
- [x] TypeScript: zero errors
- [x] Gold references: zero in EmailSignup.tsx and globals.css
