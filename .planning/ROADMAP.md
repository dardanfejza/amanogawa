# Roadmap: Amanogawa (天の川)

## Overview

Build a single-page generative art site that makes visitors feel the concept of amanogawa — the river of heaven. The build follows strict layer order: foundation utilities first, then the generative starfield (the site's emotional core), then supporting visual layers, then the scrollable content sections. This order is non-negotiable because all UI and color decisions must be validated against the actual star/river aesthetic, not guessed. Language drives downstream components, so it ships before email signup. Polish and motion accessibility close out the build against the complete component tree.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Foundation & Design System** - Next.js app shell, design tokens, typography, PRNG utility, and Supabase client
- [ ] **Phase 2: Generative Starfield** - Canvas 2D Milky Way — two-layer star field with river band, parallax, and tilt
- [ ] **Phase 3: Ambient Visual Layers** - Constellation lines, spotlight glow, and floating particle system
- [ ] **Phase 4: Hero Section** - Motion entrance animations, scroll indicator, and scroll-triggered section reveals
- [ ] **Phase 5: Definition Section** - Dictionary layout, letter-stagger reveal, typewriter effect, and etymology line
- [ ] **Phase 6: Language System** - 50+ language picker, localStorage persistence, CustomEvent bus, and RTL support
- [x] **Phase 7: Email Signup & Backend** - Supabase insert, duplicate handling, magnetic button, and RLS policy (completed 2026-04-07)
- [ ] **Phase 8: Footer & Polish** - Marquee strip, footer, prefers-reduced-motion audit

## Phase Details

### Phase 1: Foundation & Design System
**Goal**: The working Next.js app skeleton exists with all shared utilities and design conventions in place so every subsequent component can build on a stable, consistent base
**Depends on**: Nothing (first phase)
**Requirements**: FOUN-01, FOUN-02, FOUN-03, FOUN-04, FOUN-05, FOUN-06
**Success Criteria** (what must be TRUE):
  1. The app runs locally and deploys without errors using the confirmed stack (Next.js 16 + React 19 + Tailwind 4 + Motion + Supabase)
  2. The page background is deep near-black and all CSS custom property tokens (silver, gray scale) are resolvable in the browser DevTools
  3. Shippori Mincho renders Japanese characters correctly and Inter renders Latin UI text — neither bleeds into the other's glyph range
  4. The seeded PRNG produces identical values on server and client with no hydration warnings in the browser console
  5. The page layout is mobile-first and the empty section placeholders reflow correctly at all Tailwind breakpoints
**Plans**: TBD
**UI hint**: yes

### Phase 2: Generative Starfield
**Goal**: The full-viewport Canvas 2D Milky Way — the site's primary visual identity — renders correctly at all screen densities, adapts particle count for mobile, and responds to parallax scroll and mouse tilt
**Depends on**: Phase 1
**Requirements**: HERO-01, HERO-02, HERO-05, HERO-06, HERO-07
**Success Criteria** (what must be TRUE):
  1. A full-viewport starfield is visible with a denser diagonal river band of stars distinct from the sparse background layer
  2. Stars twinkle (brightness oscillation) and the canvas scales correctly on Retina/HiDPI screens — no blurry stars
  3. On a mobile or touch device, the particle count is visibly reduced and the frame rate remains smooth (no jank)
  4. Scrolling the page causes stars at different depths to move at different speeds, creating a parallax sense of depth
  5. Moving the mouse tilts the hero canvas with spring-physics rotation (±5 degrees); this effect is disabled on touch devices
**Plans**: TBD
**UI hint**: yes

### Phase 3: Ambient Visual Layers
**Goal**: The constellation reveal, cursor spotlight, and floating particle orbs are all active and visually coherent with the starfield palette
**Depends on**: Phase 2
**Requirements**: AMBI-01, AMBI-02, AMBI-03, AMBI-04
**Success Criteria** (what must be TRUE):
  1. Moving the cursor near star clusters reveals faint connecting lines forming constellation shapes — lines are invisible by default
  2. A soft silver radial glow follows the cursor across the viewport; this effect is absent on touch devices
  3. 20-30 slowly drifting ambient orbs are visible in silver/white tones against the dark background with seeded, reproducible positions
  4. All ambient effects (constellation lines, spotlight, orbs) visually harmonize with the silver/white palette — no gold or off-palette colors
**Plans**: 1 plan
Plans:
- [ ] 03-01-PLAN.md — Audit and verify all three ambient components against AMBI-01 to AMBI-04
**UI hint**: yes

### Phase 4: Hero Section
**Goal**: The hero section has entrance animations, a scroll indicator, and all scrollable content sections reveal as the user scrolls down
**Depends on**: Phase 3
**Requirements**: HERO-03, HERO-04, AMBI-05
**Success Criteria** (what must be TRUE):
  1. On page load, the hero content fades in and scales up with a 1-1.2s ease-out entrance — the first impression feels composed, not abrupt
  2. A scroll indicator (animated dot in pill shape) appears at the bottom of the hero after a short delay, signalling there is content below the fold
  3. Each content section (Definition, Signup, Footer) fades in from below with a blur-to-clear reveal as it enters the viewport — the reveal fires once per session, not on every scroll
**Plans**: TBD
**UI hint**: yes

### Phase 5: Definition Section
**Goal**: The dictionary definition block renders the word, pronunciation, etymology, and poetic text with the full animated reveal sequence
**Depends on**: Phase 4
**Requirements**: DEFN-01, DEFN-02, DEFN-03, DEFN-04, DEFN-05, DEFN-06
**Success Criteria** (what must be TRUE):
  1. The definition section shows "a·ma·no·ga·wa" with pronunciation, part of speech, and a poetic description rooted in the Tanabata/river-of-heaven mythology
  2. On first scroll into view, the title letters appear one by one with spring-stagger timing, then settle into a shimmer state
  3. The English definition text types out character by character on first view — subsequent visits show it fully rendered
  4. An etymology/origin line with a visual separator references Orihime/Vega and Hikoboshi/Altair from the Tanabata legend
  5. The language changes and the definition content transitions with an AnimatePresence crossfade rather than a hard swap
**Plans**: TBD
**UI hint**: yes

### Phase 6: Language System
**Goal**: Visitors can browse and select from 50+ languages; the chosen language persists across page loads and propagates to all language-aware components
**Depends on**: Phase 5
**Requirements**: LANG-01, LANG-02, LANG-03, LANG-04, LANG-05, LANG-06
**Success Criteria** (what must be TRUE):
  1. A searchable language picker lists 50+ languages and filters correctly when the user types — the full list is browsable without a keyboard
  2. Each language entry shows the language name, native script, and flag alongside the translated word
  3. Selecting a language and reloading the page restores the same language without requiring reselection
  4. Switching languages triggers a CustomEvent that updates the email signup placeholder, button text, and marquee text without a page reload
  5. Selecting Arabic or Hebrew switches the text direction to RTL and the definition layout mirrors correctly — no clipped text or layout overflow
**Plans**: TBD
**UI hint**: yes

### Phase 7: Email Signup & Backend
**Goal**: Visitors can submit their email address and receive appropriate feedback; the Supabase backend stores emails securely with RLS enforced before any real data is collected
**Depends on**: Phase 6
**Requirements**: SIGN-01, SIGN-02, SIGN-03, SIGN-04, SIGN-05, SIGN-06
**Success Criteria** (what must be TRUE):
  1. Submitting a valid email inserts it into Supabase and shows a success message; submitting an invalid format shows a client-side validation error without a network request
  2. Submitting the same email a second time shows an "already subscribed" message — not a generic error
  3. The submit button subtly follows the cursor when hovered (magnetic effect) and the input glows silver/white on focus
  4. RLS is enabled on the signups table: the anon key can INSERT but cannot SELECT any rows — verified from the browser SDK (not the SQL editor)
**Plans**: 2 plans
Plans:
- [x] 07-01-PLAN.md — EmailSignup component (silver styling, magnetic button, focus glow, validation, Supabase insert, language awareness)
- [x] 07-02-PLAN.md — Supabase backend setup (signups table, RLS INSERT-only policy, env vars, end-to-end verification)
**UI hint**: yes

### Phase 8: Footer & Polish
**Goal**: The site is complete — the marquee, footer, and prefers-reduced-motion support are in place and the full experience is verified on a reduced-motion OS setting
**Depends on**: Phase 7
**Requirements**: FOOT-01, FOOT-02, FOOT-03
**Success Criteria** (what must be TRUE):
  1. A slow horizontal marquee strip with thematic text is visible above the footer and updates its text when the language is changed
  2. A footer with a copyright line renders below the marquee
  3. Enabling "Reduce motion" in the OS accessibility settings stops the canvas animations, Motion entrance effects, and marquee scroll — the page remains readable without them
**Plans**: 2 plans
Plans:
- [x] 08-01-PLAN.md — Marquee and Footer components wired into page.tsx
- [x] 08-02-PLAN.md — prefers-reduced-motion audit across all animated components
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation & Design System | 0/TBD | Not started | - |
| 2. Generative Starfield | 0/TBD | Not started | - |
| 3. Ambient Visual Layers | 0/1 | Not started | - |
| 4. Hero Section | 0/TBD | Not started | - |
| 5. Definition Section | 0/TBD | Not started | - |
| 6. Language System | 0/TBD | Not started | - |
| 7. Email Signup & Backend | 2/2 | Complete   | 2026-04-07 |
| 8. Footer & Polish | 2/2 | Complete | 2026-04-07 |
