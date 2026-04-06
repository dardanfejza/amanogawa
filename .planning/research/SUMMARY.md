# Project Research Summary

**Project:** project_amanogawa
**Domain:** Single-page generative art / conceptual word site (Japanese celestial theme — 天の川)
**Researched:** 2026-04-06
**Confidence:** HIGH

## Executive Summary

Project amanogawa is a single-page generative art website centered on the Japanese word 天の川 (amanogawa — "river of heaven," the Milky Way). It follows an established structural pattern from a proven sibling project (project_horsecock): generative hero → dictionary definition → email signup → footer. The technology stack is fully resolved — Next.js 16.2.1, React 19.2.4, Tailwind CSS 4, Motion 12.38.0, and Supabase JS 2.100.1 are confirmed working together at these exact versions. The generative art approach — Canvas 2D with requestAnimationFrame, a seeded PRNG for SSR safety, and a two-layer particle system depicting a Milky Way band — is the correct and proven choice at this visual complexity level. No Three.js, WebGL, or heavy particle libraries are needed or appropriate.

The recommended approach is to build in strict layer order: foundation utilities first (fonts, seeded random, Supabase client), then the page z-index contract, then the generative starfield (the site's primary visual identity), then supporting visual layers, and finally content sections. This order is critical because all UI and color decisions must be made against the star/river aesthetic — building sections first and the art later risks visual incoherence. The CustomEvent bus pattern (no global state manager) handles language sync across the definition, email, and marquee components. All translation content is static TypeScript — no CMS, no API, no loading states.

The key risks are concentrated in the canvas and data layers. On the canvas side: using React state instead of refs in the animation loop (60fps re-render catastrophe), not adapting particle count for mobile (site-breaking on budget Android), and missing DPR scaling (blurry on Retina). On the data side: Supabase RLS must be enabled before any real emails are collected, and the `"use client"` boundary must be isolated to leaf canvas components or metadata and SSR benefits are forfeited. All of these pitfalls have clear, low-cost preventions — they just must be addressed at the correct phase.

## Key Findings

### Recommended Stack

The stack is locked to the sibling project's proven configuration. Next.js 16.2.1 with React 19.2.4, Tailwind CSS 4 (with `@tailwindcss/postcss` — the old PostCSS plugin is gone), Motion 12.38.0 (import from `motion/react`, not `framer-motion`), and Supabase JS 2.100.1 for email capture only. The generative art renderer is raw Canvas 2D with requestAnimationFrame — no Three.js (176KB gzipped for 2D dots is absurd), no p5.js (800KB, awkward React integration), no tsParticles (50-100KB, config-driven density gradients are inadequate for the Milky Way band effect).

The primary Japanese display font is Shippori Mincho (weights 400, 700) — an old-style Mincho typeface with Tokyo Tsukiji Type lineage that reads as literary and celestial, not utilitarian. CJK fonts require `preload: false` in next/font configuration — Next.js does not support preloading fonts that split into 100+ files. Inter is used for UI chrome. Noto Serif JP is available as a fallback for any characters Shippori Mincho misses.

**Core technologies:**
- Next.js 16.2.1: App framework, SSR, font optimization — locked to sibling project version
- React 19.2.4: UI rendering — React Compiler auto-memoizes Motion components
- TypeScript 5: Type safety — strict mode catches canvas ref misuse early
- Tailwind CSS 4: Styling — use `@tailwindcss/postcss` plugin (legacy plugin dropped)
- Motion 12.38.0: Scroll-driven animations, entrance effects, useScroll/useTransform
- Canvas 2D API (native): Generative Milky Way starfield — zero bundle cost, proven at this particle count
- Seeded PRNG (local utility): Deterministic star placement for SSR safety
- Shippori Mincho (next/font): Primary display font — covers both Latin and CJK glyphs
- Supabase JS 2.100.1: Email capture only — no auth, no realtime

### Expected Features

The site has a well-defined feature set derived from the sibling project pattern plus celestial-specific additions. The Milky Way band treatment is the single most important visual decision: two particle layers (80-100 sparse background stars + 200-300 denser stars normally distributed along a diagonal band), not a uniform scatter. Silver/white palette replaces the sibling project's gold throughout all canvas elements.

**Must have (table stakes — v1 launch):**
- Generative starfield hero with Milky Way river band — the entire premise depends on it
- Hero entrance animation (fade/scale) — site feels unfinished without it
- Scroll indicator — signals content below the fold
- Dictionary definition section with letter-stagger title reveal — the text is the heart of the site
- Typewriter effect on English definition (first view only) — maximum impact, fires once
- Scroll-triggered section reveals (whileInView) — baseline motion for all sections
- Multilingual language picker with 50+ languages — proven differentiator, persisted in localStorage
- Email signup with Supabase backend — the conversion goal
- Constellation lines (cursor-reveal, Canvas 2D) — most on-theme ambient interaction
- Spotlight / cursor glow — 40 lines of code, very high perceived quality lift
- Particle system background (ambient floating orbs, seeded, silver/white)
- Magnetic button on submit CTA
- Marquee text strip (language-aware, tonal separator)
- Dark celestial palette: deep near-black background, silver/white stars
- Responsive design (mobile-first, touch device degradation for cursor-only effects)
- Footer (copyright only)

**Should have (v1.x after core is validated):**
- 3D perspective tilt on hero (±5 degrees, spring physics, disabled on touch)
- Parallax scroll layers within the starfield (requires discrete z-depth layers in hero)
- Origin / etymology line in definition
- prefers-reduced-motion support audit

**Defer (v2+):**
- Opt-in ambient audio (browser autoplay restrictions, significant complexity)
- Tanabata date awareness (July 7 animation variant — novelty for return visitors)
- Generative Open Graph image (server-side canvas rendering complexity)

**Anti-features to reject if proposed:**
- Pre-rendered frame animation (explicitly generative by project spec)
- Auto-detected language redirect (breaks user control, frequently wrong)
- Fullscreen signup modal (kills contemplative tone)
- Multiple pages or routing (single-page art site by design)
- Real-time visitor counter (startup metric, wrong aesthetic register)

### Architecture Approach

The architecture is a fixed two-layer composition: visual layer (StarfieldCanvas, Particles, Spotlight — all fixed-positioned, `pointer-events-none`, z-index 0-2) behind a scrollable content layer (`<main>` at z-10 containing Hero, Definition, EmailSignup, Marquee, Footer). This z-index contract must be established in page.tsx and never violated by ad-hoc z-50 additions. Language state flows from Definition to downstream components (EmailSignup, Marquee) via a CustomEvent bus on `window` — no Zustand, no Context, no prop drilling. All translation data is static TypeScript imported at bundle time.

**Major components:**
1. `StarfieldCanvas` — Canvas 2D RAF loop, seeded two-layer Milky Way (background stars + river band), twinkle via sin wave with golden ratio offsets
2. `Particles` — Floating ambient orbs, Motion + CSS `@keyframes float`, seeded positions
3. `Spotlight` — Cursor radial glow, direct style mutation in RAF (no React re-renders)
4. `Hero` — Motion entrance animations, scroll indicator, RiverCanvas focal art
5. `Definition` — Dictionary block, LanguagePicker (50+ languages, localStorage persistence), AnimatePresence language swap, Typewriter
6. `EmailSignup` — Supabase insert, client-side validation, lang-change CustomEvent listener
7. `Marquee` — CSS animation, lang-change listener
8. `lib/random.ts` — Seeded PRNG, architecturally critical for SSR hydration safety
9. `data/translations.ts` + `data/ui-translations.ts` — Static content, all languages, zero runtime fetch

### Critical Pitfalls

1. **React state in animation loop** — Using `useState` for particle positions triggers 60 re-renders/second. Use `useRef` for all mutable animation data; run the RAF loop entirely inside `useEffect`; never call `setState` inside the RAF callback. This must be correct from day one — retrofitting is expensive.

2. **Mobile particle count not adaptive** — Desktop-tuned scenes break on budget Android (thermal throttle compounds the problem). Default Canvas 2D count to ≤300; use `navigator.hardwareConcurrency` and `window.devicePixelRatio` for device-tier detection; halve count on touch devices. Test on a real device, not DevTools emulation.

3. **`"use client"` boundary too high** — Placing `"use client"` on page.tsx or a high-level layout kills RSC benefits and breaks server-side metadata. Keep `page.tsx` as a Server Component; isolate `"use client"` to leaf canvas and animation components.

4. **Supabase RLS disabled** — The anon key is public by necessity. Without RLS, anyone can SELECT all submitted emails via the REST API. Enable RLS immediately on table creation: INSERT-only policy for anon users, no SELECT. Verify from the browser SDK (SQL Editor bypasses RLS). This is a PII data leak if missed.

5. **Japanese font order breaks Latin rendering** — If a CJK font is listed before a Latin font in `font-family`, the browser uses Japanese-font Latin glyphs (wrong weight, wrong spacing) for all ASCII. Shippori Mincho covers both scripts — use it as the sole display font. For any mixed stack, Latin font must come first. Apply `unicode-range` for strict scoping.

## Implications for Roadmap

Based on the architecture's explicit build order recommendation and the pitfall-to-phase mappings, the following phase structure is suggested:

### Phase 1: Foundation and Design System
**Rationale:** All other components depend on the font configuration, seeded PRNG, Supabase client singleton, CSS design tokens, and the z-index contract in page.tsx. The font pitfall (Japanese font order) and `"use client"` boundary must be resolved here before any component is built.
**Delivers:** Working Next.js app with correct font setup, design token CSS variables (deep near-black background, silver palette), page.tsx z-index shell, lib/fonts.ts, lib/random.ts, lib/supabase.ts, layout.tsx with metadata, empty section placeholders.
**Addresses:** Dark celestial color palette, responsive layout shell
**Avoids:** `"use client"` boundary too high (Pitfall 3), Japanese font order breakage (Pitfall 5), SEO invisibility for canvas content (Pitfall 12)

### Phase 2: Generative Starfield (Primary Visual Identity)
**Rationale:** The starfield is the site's emotional core and must be built before any UI decisions are made. Building sections first risks designing components that clash with the star/river aesthetic. Canvas setup pitfalls (DPR scaling, RAF loop pattern, resize handler, mobile adaptive count) must all be addressed here.
**Delivers:** StarfieldCanvas with two-layer Milky Way band (sparse background stars + dense river band), twinkle animation, seeded positions, DPR-aware sizing, ResizeObserver, mobile particle count adaptation, tab visibility pause.
**Uses:** Canvas 2D, lib/random.ts, isTouchRef pattern from sibling project
**Avoids:** React state in animation loop (Pitfall 1), mobile particle count mismatch (Pitfall 2), Retina canvas blur (Pitfall 8), canvas resize failure (Pitfall 14)

### Phase 3: Supporting Visual Layers
**Rationale:** Particles and Spotlight depend on the z-index contract established in Phase 1 and follow the same Canvas/RAF pattern validated in Phase 2. These are lower complexity — implement after the primary art is correct.
**Delivers:** Particles (ambient floating orbs, seeded, silver/white, CSS float animation), Spotlight (cursor radial glow, direct style mutation, disabled on touch), Constellation lines (cursor-reveal, MST topology, silver/white, passive visibility on mobile).
**Implements:** Visual layer components (components/visual/), useMousePosition hook
**Avoids:** React state on mousemove (Architecture anti-pattern 1)

### Phase 4: Hero Section
**Rationale:** With all visual layers working, the Hero section can be built against the actual aesthetic (not guessed). Motion entrance animations, scroll indicator, and the hero focal art (RiverCanvas) compose on top of the established visual contract.
**Delivers:** Hero section with Motion entrance animation (fade/scale), letter-by-letter word reveal, scroll indicator, scroll-driven parallax on canvas wrapper via Motion useScroll/useTransform.
**Implements:** components/sections/Hero.tsx, RiverCanvas (if separate from StarfieldCanvas)
**Avoids:** Blocking hero with art initialization (Architecture anti-pattern 5), scroll event listeners (Pitfall 7)

### Phase 5: Definition Section and Language System
**Rationale:** Definition is the most complex content component — it owns the translation data, language picker, typewriter, and AnimatePresence language swap. The CustomEvent bus must be established here as it drives downstream components (Phases 6-7). All translation data must be static TypeScript before this phase.
**Delivers:** Definition section with dictionary display, Typewriter (fires once on first English view), LanguagePicker (50+ languages, searchable, localStorage persistence, RTL support), AnimatePresence language swap, data/translations.ts, data/ui-translations.ts, lang-change CustomEvent.
**Implements:** components/sections/Definition.tsx, components/ui/Typewriter.tsx
**Avoids:** Fetching translation data from API (Architecture anti-pattern 4), Motion AnimatePresence fragment wrapping (Pitfall 9)

### Phase 6: Email Signup and Backend
**Rationale:** Depends on the CustomEvent bus from Phase 5 for localized UI strings. Supabase RLS must be enabled and verified before any real email is collected — this phase includes the database setup.
**Delivers:** EmailSignup with client-side validation, Supabase insert, duplicate handling (23505 → "already subscribed"), success/error states, magnetic button on submit, lang-change listener for localized strings. Supabase: signups table, RLS enabled, INSERT-only anon policy, UNIQUE constraint on email.
**Implements:** components/sections/EmailSignup.tsx
**Avoids:** Supabase RLS disabled (Pitfall 6), form duplicate submissions (Pitfall 13), service_role key exposed client-side (Security)

### Phase 7: Polish and Accessibility
**Rationale:** Marquee, Footer, grain/vignette CSS, prefers-reduced-motion audit, and scroll-triggered section reveals are all low-complexity but depend on the language system (Phase 5) and the full page structure being in place.
**Delivers:** Marquee (CSS animation, lang-change listener), Footer (copyright only), whileInView scroll reveals on all sections, prefers-reduced-motion kill-switches on canvas and Motion animations, tab visibility pause for canvas, accessibility audit (canvas role="img" aria-label, contrast ratios, screen reader test).
**Avoids:** prefers-reduced-motion ignored (Pitfall 10), dark theme eye strain (Pitfall 11), form success state unclear (UX pitfall)

### Phase Ordering Rationale

- Foundation before art because fonts, PRNG, and z-index contract are dependencies of every subsequent component.
- Art before UI because all visual and color decisions for the content sections must be validated against the actual star/river aesthetic.
- Language system before email signup because the CustomEvent bus drives email UI strings and marquee text.
- Polish and accessibility last because it requires the full component tree to audit meaningfully.
- This order matches the explicit build sequence documented in ARCHITECTURE.md and front-loads the highest-risk canvas pitfalls (Phases 1-2).

### Research Flags

Phases with well-documented patterns (standard — skip research-phase):
- **Phase 1 (Foundation):** Next.js App Router setup, next/font for CJK, Tailwind 4 PostCSS — all proven in sibling project. No research needed.
- **Phase 3 (Supporting Visual Layers):** Spotlight and Particles are exact copies of sibling project with palette swap. Pattern is documented.
- **Phase 6 (Email Signup):** Supabase insert with RLS is a standard pattern fully documented in both sibling project and Supabase docs.

Phases that may benefit from deeper research during planning:
- **Phase 2 (Generative Starfield):** The two-layer Milky Way band with diagonal Gaussian density distribution is novel — not a direct copy from sibling project. The exact math for the river band density falloff (normal distribution parameters, diagonal angle, drift speed) should be validated before implementation. Consider a quick spike.
- **Phase 5 (Language System):** RTL support for Arabic/Hebrew edge cases in the language picker have not been fully verified. Test early with Arabic.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Exact versions proven in working sibling project (project_horsecock). Canvas 2D vs WebGL decision validated against bundlephobia API data and benchmark sources. Font configuration verified against Next.js GitHub PRs and official docs. |
| Features | HIGH | Feature set derived directly from sibling project source code inspection plus 2025-2026 creative web design ecosystem research. Milky Way band two-layer approach is research-recommended, not yet validated in production for this project. |
| Architecture | HIGH | Architecture derived from direct inspection of sibling project source code. Z-index contract, CustomEvent bus, seeded PRNG pattern, and Canvas RAF loop pattern are all proven in production. |
| Pitfalls | HIGH | Most pitfalls verified against official documentation (MDN, Next.js docs, Supabase docs, Motion docs) and multiple independent community sources. React state/RAF pitfall verified against profiling methodology. RLS pitfall verified against Supabase security docs. |

**Overall confidence:** HIGH

### Gaps to Address

- **Milky Way band density math:** The specific parameters for the diagonal river band (Gaussian sigma, angle, drift speed, star size variation by density zone) have not been prototyped. The approach is well-founded but the exact visual outcome is unknown. Run a spike in Phase 2 before committing to final parameters.
- **RTL language support in picker:** Arabic and Hebrew RTL rendering in the searchable dropdown has not been end-to-end tested in this stack configuration. Flag for early testing in Phase 5.
- **Supabase project setup:** Database table schema and RLS policy SQL are specified in research but not yet created. Must be set up before Phase 6.
- **Star count tuning for mobile:** The recommended 80-100 background + 200-300 river band counts are starting points. Actual tuning requires profiling on a real mid-range Android device during Phase 2.

## Sources

### Primary (HIGH confidence)
- `/Users/dfejza/Dev/project_horsecock/src/` — direct source inspection: Constellations.tsx, Particles.tsx, Definition.tsx, fonts.ts, lib/random.ts, package.json
- bundlephobia API — three@0.183.2 gzip: 179,962 bytes (~176KB) confirmed
- Next.js GitHub PR #44594 — confirms `preload: false` required for CJK fonts
- Supabase Docs: Row Level Security guide — RLS patterns for anon INSERT policies
- motion.dev — React 19 compatibility, `motion/react` import path
- nextjs.org/docs — server/client component boundary rules, metadata API
- MDN Web Docs — Canvas 2D optimization, requestAnimationFrame patterns
- fontsource.org — Shippori Mincho weights and subset availability

### Secondary (MEDIUM confidence)
- SVGGenie benchmark (2025) — Canvas 2D handles 50K elements at 55fps; WebGL threshold at 500K
- Webflow Blog / Figma Resource Library — 2025-2026 creative web design trend validation
- WebSearch results — Shippori Mincho description ("old-style Mincho for novel writers")
- Bloomstreet Japan — Japanese CSS font-family ordering best practice
- fsjs.dev — React 19 animation performance pitfalls

### Tertiary (LOW confidence)
- PlayCanvas Forum — mobile particle performance estimates (general heuristics, not benchmarks for this specific stack)
- Creative web trend sources — feature expectation validation for art/concept sites

---
*Research completed: 2026-04-06*
*Ready for roadmap: yes*
