# Feature Research

**Domain:** Single-page generative art / conceptual word site (Japanese celestial theme)
**Researched:** 2026-04-06
**Confidence:** HIGH — verified against sibling project source code and 2025-2026 web design ecosystem

---

## Context

This site follows the exact structural pattern of project_horsecock (sibling project): generative hero → dictionary definition → email signup → footer. The reference implementation is battle-tested and provides a component-by-component blueprint. Features below are categorized based on both what the reference project ships and what the broader creative/conceptual art site ecosystem expects.

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features that set the baseline. Missing any of these makes the site feel broken or unfinished relative to the creative web standard.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Generative starfield / particle hero | The whole premise — without a living, breathing visual the site has nothing to say. Static images break the celestial concept. | HIGH | Canvas or CSS-based, not pre-rendered frames. Milky Way needs a river-of-stars quality: a band of denser stars with a directional flow, not a uniform scatter. |
| Hero enters with animation (fade/scale) | Every quality creative site has a deliberate entrance. No animation = site feels unfinished. | LOW | Motion (Framer Motion) `initial`/`animate` with `opacity + scale` on mount. 1-1.5s ease-out. |
| Scroll indicator | Standard on full-viewport heroes. Users need a signal that there's more below the fold. | LOW | Scroll-animated dot inside a pill/mouse-shaped container. Delayed appear after hero loads (~1.5s). |
| Dictionary-style definition section | This is the core content. Word, phonetic pronunciation, part of speech, poetic definition. | MEDIUM | Font hierarchy matters: large display word, smaller IPA pronunciation, italic noun label, body-sized definition text. |
| Typewriter effect on definition | Expected on sites with poetic, reveal-style text. Creates the sense of the definition being "spoken." | LOW | Fires once on first view (not every scroll). Only on initial English render — switching language shows text instantly. |
| Scroll-triggered section reveals | Standard in 2025-2026 creative sites. Sections that appear instantly feel static. | LOW | `whileInView` with `opacity + y-translate + blur` on each section. Runs once (`once: true`). |
| Multilingual language picker | Site is about a Japanese word — visitors expect translations. Also a signal of care and scope. | MEDIUM | Searchable dropdown, 50+ languages, flag + name + native name. Persisted in localStorage. RTL support for Arabic/Hebrew. |
| Email signup with Supabase backend | The CTA. Without it the site has no conversion. | MEDIUM | Input + submit button, client-side email validation, duplicate handling (23505 error code = already subscribed), success state, error state. |
| Dark celestial color palette | Users visiting a Japanese Milky Way art site have aesthetic expectations. Silver/white on deep black. Any warm colors (gold, amber) break the palette. | LOW | CSS custom properties. Silver: `#C0C0C0` family. Deep black: `#0a0a0f` to `#0d0d1a` (cool dark). |
| Responsive design (mobile-first) | Non-negotiable in 2025. Mobile users are the majority on viral/social traffic. | LOW | Tailwind responsive breakpoints. Hero art must degrade gracefully on small screens. Touch devices get alternate experiences for mouse-only interactions. |
| Footer with copyright | Legal minimum. Absence looks unfinished. | LOW | One line. Year, title or symbol. Nothing more. |

---

### Differentiators (Competitive Advantage)

Features that elevate this from a template to an experience. Not required, but each one measurably increases the sense of wonder the project requires.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Milky Way river band in hero | Most starfield implementations scatter stars uniformly. A Milky Way needs a denser, luminous band cutting across the canvas at an angle — this is the concept, not decoration. | HIGH | Canvas 2D or CSS. Options: (a) Perlin noise density field with higher star concentration along a diagonal band; (b) two overlapping particle systems — sparse background stars + dense band; (c) CSS `radial-gradient` glow band overlaid on canvas particles. Approach (b) is most flexible and performant. |
| Parallax scroll on hero elements | Stars at different depths should move at different speeds as the user scrolls. Creates depth and reinforces the "looking up at the sky" metaphor. | MEDIUM | Two or three layers: background stars slow, foreground stars faster, glow band anchored. Use `useScroll` + `useTransform` from Motion. |
| 3D perspective tilt on mouse move | Creates the sensation that the starfield has depth — the sky "moves" as you look around. Used in horsecock hero. | MEDIUM | `rotateX`/`rotateY` spring physics via Motion `useSpring`. Disabled on touch devices. `transformPerspective: 1000`. Max ±5 degrees. |
| Constellation lines (cursor-reveal) | Invisible by default, revealed as the cursor approaches. Creates a sense of hidden structure in the stars — depth discovery. This is the single best ambient interaction for a celestial theme. | HIGH | Canvas 2D render loop with `requestAnimationFrame`. Star clusters generated via seeded random (reproducible). MST (Prim's algorithm) for natural branching topology. Lerp opacity toward cursor proximity target. On mobile: low-opacity passive visibility (no cursor). Silver/white color instead of gold. |
| Spotlight / cursor glow | Cursor leaves a soft radial glow on the dark background — feels like shining a light across the night sky. Very low cost, very high perceived quality. | LOW | Fixed overlay div, `radial-gradient` centered on `mousemove` coordinates via `requestAnimationFrame`. Disabled on touch. |
| Letter-by-letter word reveal on title | The Japanese/English word appears character by character with spring stagger, then transitions to a shimmer/glow state. Establishes the "dictionary is alive" tone. | LOW | `motion.span` per character, staggered `opacity + y` animation on mount. After reveal completes, CSS shimmer animation class applied. |
| Marquee text strip between signup and footer | Repeating thematic text in a slow horizontal scroll. Acts as a tonal separator — subtle rhythmic motion that reinforces the infinite/cosmic quality. | LOW | CSS `animation: marquee Xs linear infinite`. Duplicate content span for seamless loop. Language-aware (text updates with language picker). |
| Particle system background (floating orbs) | 20-30 small glowing orbs floating slowly across the full viewport. Adds ambient motion in peripheral vision without distracting from the hero. | LOW | Seeded random positions/sizes/durations (prevents hydration mismatch in Next.js SSR). Parallax offset on scroll via `useScroll` + `useTransform`. Silver/white color for palette fit. |
| Origin / etymology line in definition | After the poetic definition, a quieter line noting the Japanese origin (Tanabata myth, Vega/Altair, etc.). Rewards curious readers. | LOW | Visually separated with a thin border-top, lower opacity, smaller font. Fades in with delay after definition appears. |
| Localized UI strings | Language picker doesn't just translate the definition — it translates the entire UI (signup placeholder, button text, thank-you message, marquee text). | MEDIUM | `ui-translations` data module keyed by language code. `lang-change` CustomEvent for cross-component sync. |
| Input focus glow effect | Email input subtly glows when focused — a small tactile signal that reinforces the celestial aesthetic. | LOW | CSS `box-shadow` transition on `:focus`. Silver/white glow color. |
| Magnetic button on signup CTA | The submit button subtly follows the cursor when nearby. Creates a premium, tactile feel that rewards hovering before clicking. | LOW | Already proven in horsecock. `useSpring` x/y on the button element. 120px detection radius, 0.3 strength multiplier. |

---

### Anti-Features (Commonly Requested, Often Problematic)

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Pre-rendered frame animation (like horsecock hero) | Smooth, high-quality visual. Horsecock used this. | Amanogawa is explicitly generative — static frames feel wrong for an infinite cosmic concept. Requires large asset files. Out of scope per PROJECT.md. | Generative Canvas/CSS art. The Milky Way should feel infinite and procedural, not looped. |
| Auto-detected language redirect | Feels smart and user-respecting. | Language auto-detection is frequently wrong for multilingual users. It's jarring and breaks user control. | Show English by default. Language picker is visible (though subtle) — users self-select. Persist choice in localStorage. |
| Fullscreen takeover modal for signup | Forces attention on the conversion goal. | Kills the contemplative tone. This is an art site, not a SaaS. Aggressive modals break trust. | Email form flows naturally in the page structure after the definition section. Let the experience sell the signup. |
| Autoplaying background audio / ambient sound | Celestial/ambient audio could deepen immersion. | Instant tab-close trigger. Accessibility violation. Most browsers block autoplay anyway. | Visual motion does the atmospheric work. Audio could be an opt-in later feature (v2+), never autoplay. |
| Page loading screen / splash screen | Buying time while assets load. | Adds friction before the experience begins. For a single-page site with a Canvas-based hero, time-to-first-paint should be fast. | Animate elements in as they render. Use React Suspense boundaries and `loading="lazy"` for non-critical assets. |
| Multiple pages or routing | More content, more SEO surface. | This is a single-page art site by design. Routing adds complexity and fragments the experience. | Single page, single scroll journey. All content is one continuous experience. |
| Social share buttons | More viral spread. | Visually cluttered. The share signal comes from the URL being copied, not buttons on the page. Buttons feel commercial. | Clean footer. Let the URL and screenshot-worthy hero do the sharing. |
| CMS-editable content | Flexibility for non-developers. | Adds infrastructure complexity for content that will barely change. The definition text is poetic and curated — it's not blog content. | Static TypeScript data files. Update via code. |
| Real-time star count / visitor counter | Community signal. | Feels like a startup metric, not an art piece. Breaks the contemplative tone. | The marquee text and email signup create a sense of community without data displays. |

---

## Feature Dependencies

```
[Generative Starfield Hero]
    └──requires──> [Canvas 2D setup + requestAnimationFrame loop]
    └──requires──> [Seeded random (SSR-safe, reproducible)]
                       └──provides seed to──> [Particle System]
                       └──provides seed to──> [Constellation Lines]

[Constellation Lines (cursor-reveal)]
    └──requires──> [Canvas 2D render loop] (shares with hero OR separate canvas)
    └──requires──> [mousemove listener]
    └──enhances──> [Generative Starfield Hero]

[3D Perspective Tilt]
    └──requires──> [Motion (Framer Motion) useSpring]
    └──requires──> [mousemove listener]
    └──conflicts──> [Touch devices] → disable on touch

[Spotlight / Cursor Glow]
    └──requires──> [mousemove listener]
    └──conflicts──> [Touch devices] → render null on touch

[Typewriter Effect]
    └──requires──> [Definition section mounted]
    └──requires──> [Language = English (first visit)]
    └──conflicts──> [Language picker selection] → skip typewriter, show text immediately

[Multilingual Language Picker]
    └──requires──> [translations data module (50+ entries)]
    └──requires──> [ui-translations data module]
    └──provides──> [lang-change CustomEvent]
                       └──consumed by──> [Email Signup UI strings]
                       └──consumed by──> [Marquee text]
                       └──consumed by──> [Definition body]

[Email Signup]
    └──requires──> [Supabase project + signups table]
    └──requires──> [NEXT_PUBLIC_SUPABASE_URL + ANON_KEY env vars]
    └──requires──> [lang-change event] (for localized UI strings)

[Magnetic Button]
    └──requires──> [Motion useSpring]
    └──requires──> [mousemove listener]
    └──conflicts──> [Touch devices] → skip effect

[Marquee]
    └──requires──> [lang-change event] (for localized text)
    └──enhances──> [Footer transition] (tonal separator)

[Parallax Scroll on Hero]
    └──requires──> [Motion useScroll + useTransform]
    └──enhances──> [Generative Starfield Hero]

[Letter-by-letter title reveal]
    └──requires──> [Motion AnimatePresence + motion.span]
    └──enhances──> [Definition section]
```

### Dependency Notes

- **Starfield requires seeded random:** Next.js SSR will produce a hydration mismatch if particle positions are generated with `Math.random()` at render time. A seeded deterministic function (same output server and client) is required. This is proven in horsecock's `lib/random.ts`.
- **Constellation lines and Spotlight share the mousemove listener:** These can be implemented as independent components each adding their own listener. Both must check for touch and disable themselves. The pattern is proven in horsecock.
- **Language picker drives three downstream components:** Definition body, Email Signup UI strings, and Marquee text all subscribe to the `lang-change` CustomEvent. This event-based coupling avoids prop drilling through unrelated layout structure.
- **Typewriter conflicts with language switching:** The typewriter should only fire once — on first English render. Any language change shows the translated text immediately without typewriter. `hasInteracted` state flag controls this (proven pattern from horsecock).

---

## MVP Definition

### Launch With (v1)

The minimum to deliver the core experience and capture signups.

- [ ] **Generative starfield hero with Milky Way band** — the concept requires it. Without a river-of-stars quality, the site fails its premise.
- [ ] **Hero entrance animation (fade/scale)** — makes the arrival feel intentional.
- [ ] **Scroll indicator** — guides users who may not scroll naturally on a full-viewport hero.
- [ ] **Dictionary definition section with letter-stagger title reveal** — the text is the heart of the site.
- [ ] **Typewriter effect on English definition (first view)** — one-time reveal, maximum impact.
- [ ] **Scroll-triggered section reveals (whileInView)** — baseline motion for all sections.
- [ ] **Multilingual language picker with 50+ languages** — proven differentiator from horsecock, low incremental effort with translations data.
- [ ] **Email signup with Supabase** — the conversion goal.
- [ ] **Magnetic button on submit** — trivial to add, measurably premium feel.
- [ ] **Particle system background (ambient floating orbs)** — sets the celestial tone without requiring Canvas hero complexity.
- [ ] **Spotlight / cursor glow** — 40 lines of code, very high quality perception lift.
- [ ] **Marquee text strip** — tonal separator, language-aware.
- [ ] **Constellation lines (cursor-reveal)** — the single most on-theme ambient interaction. Canvas complexity is high but the pattern is proven in horsecock.
- [ ] **Dark celestial palette (silver/white on deep black)** — color is non-negotiable for the theme.
- [ ] **Responsive design** — non-negotiable.
- [ ] **Footer** — minimal, copyright only.

### Add After Validation (v1.x)

Features to add once the core is working and shipping.

- [ ] **3D perspective tilt on hero** — adds depth, medium complexity. Add after the generative hero art is finalized (the tilt wraps whatever visual is in the hero).
- [ ] **Parallax scroll layers within the starfield** — requires the hero art to have discrete z-depth layers. Add after the hero's layer structure is settled.
- [ ] **Origin / etymology line in definition** — content writing task more than engineering. Add when copy is finalized.
- [ ] **prefers-reduced-motion support** — accessibility improvement. Audit and add motion kill-switches after core is stable.

### Future Consideration (v2+)

- [ ] **Opt-in ambient audio** — browser autoplay restrictions make this complex. Only if demand exists.
- [ ] **Tanabata date awareness** — animate the hero differently on July 7 (the Star Festival). Novelty feature for return visitors.
- [ ] **Share card / Open Graph image** — generative OG image from the hero canvas. Useful for social sharing but requires server-side canvas rendering complexity.

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Generative starfield hero (Milky Way band) | HIGH | HIGH | P1 |
| Dark celestial color palette | HIGH | LOW | P1 |
| Hero entrance animation | HIGH | LOW | P1 |
| Dictionary definition + title reveal | HIGH | LOW | P1 |
| Typewriter effect | HIGH | LOW | P1 |
| Email signup + Supabase | HIGH | MEDIUM | P1 |
| Multilingual language picker | HIGH | MEDIUM | P1 |
| Responsive design | HIGH | LOW | P1 |
| Constellation lines (cursor-reveal) | HIGH | HIGH | P1 |
| Spotlight / cursor glow | HIGH | LOW | P1 |
| Particle system background | MEDIUM | LOW | P1 |
| Scroll indicator | MEDIUM | LOW | P1 |
| Magnetic button | MEDIUM | LOW | P1 |
| Marquee text strip | MEDIUM | LOW | P1 |
| Scroll-triggered section reveals | MEDIUM | LOW | P1 |
| 3D perspective tilt on hero | MEDIUM | MEDIUM | P2 |
| Parallax scroll layers in hero | MEDIUM | MEDIUM | P2 |
| Etymology / origin line | LOW | LOW | P2 |
| prefers-reduced-motion support | MEDIUM | LOW | P2 |
| Localized UI strings (full) | MEDIUM | LOW | P1 |
| Opt-in ambient audio | LOW | HIGH | P3 |
| Tanabata date awareness | LOW | MEDIUM | P3 |
| Generative OG image | LOW | HIGH | P3 |

**Priority key:**
- P1: Must have for launch
- P2: Should have, add when possible
- P3: Nice to have, future consideration

---

## Competitor / Reference Feature Analysis

| Feature | project_horsecock (reference) | Typical art/concept sites | Our approach |
|---------|-------------------------------|---------------------------|--------------|
| Hero art | Pre-rendered frame animation (10 frames, scroll-driven) | Static image or video background | Generative Canvas — Milky Way band with two particle layers (background sparse + dense river band) |
| Hero interaction | Scroll drives frame index; mouse tilt; click replays | Hover parallax | Scroll parallax on star layers; mouse tilt; stars twinkle via sin wave |
| Background particles | 30 floating orbs, gold, seeded | Particles.js / tsParticles | Same seeded approach, silver/white palette |
| Constellation lines | Canvas, cursor-reveal, MST topology, gold | None or static SVG | Same Canvas approach, silver/white — Milky Way constellations instead of arbitrary clusters |
| Cursor glow | Radial gradient overlay, gold, mouse-follow | Rare | Same implementation, silver/white glow |
| Definition title | Letter-stagger reveal, then shimmer | Static heading | Same pattern |
| Typewriter | On first English view only | On every scroll-enter | Once only — more impactful |
| Language picker | Searchable dropdown, 50+ languages, localStorage | Globe icon dropdown, usually 5-10 languages | Same, with Japanese-specific attention (ja should be prominent) |
| Email signup | Input + magnetic button, Supabase, localized strings | Generic form or Mailchimp embed | Same proven pattern |
| Marquee | CSS animation, language-aware text | Rare in art sites, common in e-commerce | Retain — it adds tonal rhythm between the CTA and footer |
| Footer | Copyright only | Varies | Copyright only — no nav, no links, no social icons |

---

## Key Implementation Notes

**Milky Way band (most important implementation decision):**
The hero must convey "river of heaven" — not just a field of stars. Recommended approach: two-layer particle system. Layer 1: sparse background stars (~80-100 particles, distributed across the full canvas, small, low opacity). Layer 2: Milky Way band (~200-300 denser particles, normally distributed along a diagonal axis — roughly 30-45 degrees — with a Gaussian-like density falloff from the band center). A soft radial-gradient glow overlay (CSS, not Canvas) reinforces the band luminosity without Canvas compositing complexity. The band should drift very slowly (near imperceptible motion) to feel alive, not looped.

**Canvas vs CSS for hero:**
Use Canvas 2D for the particle systems (full control, performance). Use a CSS `radial-gradient` or `linear-gradient` glow strip overlay for the Milky Way band luminosity — this avoids Canvas compositing modes and is more maintainable.

**Silver palette for constellation lines and particles:**
Horsecock uses `rgba(212, 175, 55, ...)` (gold) throughout. Amanogawa must use silver: `rgba(192, 192, 192, ...)` or `rgba(220, 220, 255, ...)` (slight blue-white for a cooler stellar feel). The `GOLD` constant in Constellations.tsx becomes `SILVER`.

**Seeded random is mandatory:**
`Math.random()` at render time causes React hydration mismatches in Next.js. The horsecock pattern (`lib/random.ts` with a simple LCG seeded by index) must be replicated exactly.

**Touch device degradation:**
Three interactive features disable on touch: spotlight, magnetic button, constellation cursor-reveal. Constellations fall back to low-opacity passive visibility on mobile. This is the correct behavior — don't try to simulate cursor on touch.

---

## Sources

- project_horsecock source code (sibling project, `/Users/dfejza/Dev/project_horsecock/src/`) — HIGH confidence, direct implementation reference
- Web Design Trends 2025-2026: [Figma Resource Library](https://www.figma.com/resource-library/web-design-trends/), [Webflow Blog](https://webflow.com/blog/web-design-trends-2026), [Mockplus](https://www.mockplus.com/blog/post/web-design-trends-for-2025) — MEDIUM confidence
- Scroll animation patterns: [Creative Corner Studio](https://www.creativecorner.studio/blog/website-scroll-animations), [Builder.io](https://www.builder.io/blog/scroll-driven-animations) — MEDIUM confidence
- Magnetic button implementation: [Olivier Larose](https://blog.olivierlarose.com/tutorials/magnetic-button), [Codrops](https://tympanus.net/codrops/2020/08/05/magnetic-buttons/) — HIGH confidence (pattern matches horsecock implementation)
- Constellation canvas patterns: [Nick Felker on Medium](https://fleker.medium.com/building-a-constellation-effect-for-the-web-with-html-canvas-fae3d4e0e7d2), [thenextweb/constellation](https://github.com/thenextweb/constellation) — HIGH confidence (matches horsecock Constellations.tsx approach)
- Particle system for React: [tsParticles](https://particles.js.org/), [shadcn particles background](https://www.shadcn.io/background/particles) — HIGH confidence
- Typewriter in Motion: [Motion React Typewriter docs](https://motion.dev/docs/react-typewriter) — HIGH confidence

---

*Feature research for: project_amanogawa — single-page generative art / conceptual word site (Japanese celestial)*
*Researched: 2026-04-06*
