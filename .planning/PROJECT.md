# Amanogawa (天の川)

## What This Is

A single-page art website exploring the Japanese cultural concept of the Milky Way — "amanogawa" (天の川), literally "river of heaven." The site follows the same structure as project_horsecock: a generative hero visual, a dictionary-style definition with multilingual translations, and an email signup. The visual identity is dark and monochrome celestial — silver, white, soft grays against deep black.

## Core Value

The generative starfield hero and poetic definition must create an immediate sense of wonder — the site exists to make the visitor feel the concept, not just read about it.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Generative/CSS hero art depicting the Milky Way as a river of stars
- [ ] Dictionary-style definition section: word, pronunciation, part of speech, poetic description
- [ ] Multilingual translation support with language picker (same pattern as project_horsecock)
- [ ] Email signup form backed by Supabase
- [ ] Dark monochrome celestial color palette (silver/white/gray on black)
- [ ] Smooth scroll-driven animations and motion effects
- [ ] Responsive design (mobile-first, scales to desktop)
- [ ] Single-page layout: Hero → Definition → Signup → Footer

### Out of Scope

- Frame-based image animation — using generative art instead
- Multiple pages or routing — single-page only
- User accounts or authentication — signup is email capture only
- CMS or admin panel — static content
- OAuth or social login — not applicable

## Context

- **Reference project:** `../project_horsecock` — same team, same stack, same single-page art site format. Horsecock used a mythical creature concept with gold accents; amanogawa uses the Japanese Milky Way concept with silver/white palette.
- **Stack precedent:** Next.js 16, React 19, Tailwind CSS 4, Motion (Framer Motion), Supabase. Same dependencies proven in horsecock.
- **Cultural context:** Amanogawa (天の川) is central to the Tanabata (七夕) legend — the Star Festival where Orihime (Vega) and Hikoboshi (Altair) are separated by the celestial river and reunite once a year. The definition text should capture this poetic mythology.
- **Visual direction:** Monochrome celestial — silver starlight, white accents, soft grays. No gold. The generative hero should feel like looking up at the night sky.

## Constraints

- **Tech stack**: Next.js + React + Tailwind + Motion + Supabase — matching project_horsecock for consistency
- **Format**: Single-page art site — Hero, Definition, Signup, Footer (same structure as horsecock)
- **Art approach**: Generative/CSS only — no pre-rendered frame sequences
- **Backend**: Supabase for email signups — new project/table, same pattern

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Generative hero instead of image frames | Fits the cosmic/infinite nature of the Milky Way better than static frames | — Pending |
| Silver/white palette instead of gold | Differentiates from horsecock; silver feels more celestial/starlight | — Pending |
| Same stack as horsecock | Proven, familiar, fast to build | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-06 after initialization*
