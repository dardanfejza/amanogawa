# Requirements: Amanogawa (天の川)

**Defined:** 2026-04-06
**Core Value:** The generative starfield hero and poetic definition must create an immediate sense of wonder

## v1 Requirements

### Foundation

- [ ] **FOUN-01**: Site uses Next.js 16 + React 19 + Tailwind CSS 4 + Motion + Supabase stack
- [ ] **FOUN-02**: Dark celestial color palette with silver/white/gray on deep black background
- [ ] **FOUN-03**: Design tokens (CSS custom properties) for consistent palette across all components
- [ ] **FOUN-04**: Seeded PRNG utility for SSR-safe reproducible random values (no hydration mismatch)
- [ ] **FOUN-05**: Responsive layout (mobile-first, scales to desktop via Tailwind breakpoints)
- [ ] **FOUN-06**: Japanese + Latin typography system (Shippori Mincho + Inter, preload:false for CJK)

### Hero & Generative Art

- [ ] **HERO-01**: Full-viewport generative starfield hero rendered via Canvas 2D
- [ ] **HERO-02**: Milky Way river band — denser star concentration along a diagonal axis
- [ ] **HERO-03**: Hero entrance animation (fade + scale on mount, 1-1.2s ease-out)
- [ ] **HERO-04**: Scroll indicator at bottom of hero (animated dot in pill shape, delayed appear)
- [ ] **HERO-05**: Parallax scroll — stars at different depths move at different speeds
- [ ] **HERO-06**: 3D perspective tilt on mouse move (rotateX/Y spring physics, disabled on touch)
- [ ] **HERO-07**: Adaptive particle count — reduce stars on mobile/touch devices for performance

### Ambient Visual Effects

- [ ] **AMBI-01**: Constellation lines — invisible by default, revealed on cursor proximity
- [ ] **AMBI-02**: Constellation lines use seeded random star clusters with MST branching topology
- [ ] **AMBI-03**: Spotlight / cursor glow — soft radial gradient follows cursor (disabled on touch)
- [ ] **AMBI-04**: Particle system — 20-30 floating orbs across full viewport with seeded positions
- [ ] **AMBI-05**: Scroll-triggered section reveals (opacity + y-translate + blur, fires once)

### Definition Section

- [ ] **DEFN-01**: Dictionary-style layout: word "a·ma·no·ga·wa", pronunciation /amanogawa/, part of speech
- [ ] **DEFN-02**: Letter-by-letter title reveal with spring stagger animation, then shimmer state
- [ ] **DEFN-03**: Poetic definition text capturing the Tanabaka/river-of-heaven mythology
- [ ] **DEFN-04**: Typewriter effect on definition text (first view only, English only)
- [ ] **DEFN-05**: Origin/etymology line — Tanabata myth (Orihime/Vega, Hikoboshi/Altair) with visual separator
- [ ] **DEFN-06**: AnimatePresence transitions when switching languages

### Language System

- [ ] **LANG-01**: Multilingual translations for 50+ languages with searchable dropdown picker
- [ ] **LANG-02**: Each translation includes: name, native name, flag, translated text, direction (LTR/RTL)
- [ ] **LANG-03**: Language selection persisted in localStorage
- [ ] **LANG-04**: Cross-component language sync via CustomEvent("lang-change") on window
- [ ] **LANG-05**: Localized UI strings — signup placeholder, button text, thank-you message, marquee
- [ ] **LANG-06**: RTL support for Arabic, Hebrew, and other RTL languages

### Email Signup

- [x] **SIGN-01**: Email input with client-side validation and Supabase backend insert
- [x] **SIGN-02**: Duplicate email handling (Supabase 23505 error code → already subscribed)
- [x] **SIGN-03**: Success and error states with appropriate messaging
- [x] **SIGN-04**: Magnetic button effect — submit button subtly follows cursor on hover
- [x] **SIGN-05**: Input focus glow effect (silver/white box-shadow transition)
- [x] **SIGN-06**: Supabase RLS enabled with INSERT-only policy on signups table

### Footer & Polish

- [ ] **FOOT-01**: Marquee text strip — slow horizontal scroll with thematic text, language-aware
- [ ] **FOOT-02**: Footer with copyright line
- [ ] **FOOT-03**: prefers-reduced-motion support — disable/reduce animations when OS setting is on

## v2 Requirements

### Accessibility Enhancements

- **A11Y-01**: ARIA labels on Canvas elements for screen reader context
- **A11Y-02**: Keyboard navigation for language picker
- **A11Y-03**: High contrast mode support

### Audio

- **AUDI-01**: Opt-in ambient audio (celestial/atmospheric soundscape)

### SEO & Social

- **SEO-01**: Open Graph / Twitter Card meta tags with preview image
- **SEO-02**: Structured data markup

## Out of Scope

| Feature | Reason |
|---------|--------|
| Pre-rendered frame animation | Using generative art — frames feel wrong for an infinite cosmic concept |
| Multiple pages or routing | Single-page art site by design |
| Auto-detected language | Frequently wrong for multilingual users, breaks user control |
| Fullscreen signup modal | Kills contemplative tone — art site, not SaaS |
| Autoplay audio | Instant tab-close trigger, accessibility violation |
| CMS / admin panel | Static content, rarely changes |
| Social share buttons | Cluttered, commercial feel — let the URL do the sharing |
| Visitor counter | Startup metric feel, breaks contemplative tone |
| User accounts / auth | Signup is email capture only |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| FOUN-01 | Phase 1 | Pending |
| FOUN-02 | Phase 1 | Pending |
| FOUN-03 | Phase 1 | Pending |
| FOUN-04 | Phase 1 | Pending |
| FOUN-05 | Phase 1 | Pending |
| FOUN-06 | Phase 1 | Pending |
| HERO-01 | Phase 2 | Pending |
| HERO-02 | Phase 2 | Pending |
| HERO-03 | Phase 4 | Pending |
| HERO-04 | Phase 4 | Pending |
| HERO-05 | Phase 2 | Pending |
| HERO-06 | Phase 2 | Pending |
| HERO-07 | Phase 2 | Pending |
| AMBI-01 | Phase 3 | Pending |
| AMBI-02 | Phase 3 | Pending |
| AMBI-03 | Phase 3 | Pending |
| AMBI-04 | Phase 3 | Pending |
| AMBI-05 | Phase 4 | Pending |
| DEFN-01 | Phase 5 | Pending |
| DEFN-02 | Phase 5 | Pending |
| DEFN-03 | Phase 5 | Pending |
| DEFN-04 | Phase 5 | Pending |
| DEFN-05 | Phase 5 | Pending |
| DEFN-06 | Phase 5 | Pending |
| LANG-01 | Phase 6 | Pending |
| LANG-02 | Phase 6 | Pending |
| LANG-03 | Phase 6 | Pending |
| LANG-04 | Phase 6 | Pending |
| LANG-05 | Phase 6 | Pending |
| LANG-06 | Phase 6 | Pending |
| SIGN-01 | Phase 7 | Complete |
| SIGN-02 | Phase 7 | Complete |
| SIGN-03 | Phase 7 | Complete |
| SIGN-04 | Phase 7 | Complete |
| SIGN-05 | Phase 7 | Complete |
| SIGN-06 | Phase 7 | Complete |
| FOOT-01 | Phase 8 | Pending |
| FOOT-02 | Phase 8 | Pending |
| FOOT-03 | Phase 8 | Pending |

**Coverage:**
- v1 requirements: 39 total
- Mapped to phases: 39
- Unmapped: 0

---
*Requirements defined: 2026-04-06*
*Last updated: 2026-04-06 after roadmap creation — all 39 requirements mapped*
