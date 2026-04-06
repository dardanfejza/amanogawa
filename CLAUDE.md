<!-- GSD:project-start source:PROJECT.md -->
## Project

**Amanogawa (天の川)**

A single-page art website exploring the Japanese cultural concept of the Milky Way — "amanogawa" (天の川), literally "river of heaven." The site follows the same structure as project_horsecock: a generative hero visual, a dictionary-style definition with multilingual translations, and an email signup. The visual identity is dark and monochrome celestial — silver, white, soft grays against deep black.

**Core Value:** The generative starfield hero and poetic definition must create an immediate sense of wonder — the site exists to make the visitor feel the concept, not just read about it.

### Constraints

- **Tech stack**: Next.js + React + Tailwind + Motion + Supabase — matching project_horsecock for consistency
- **Format**: Single-page art site — Hero, Definition, Signup, Footer (same structure as horsecock)
- **Art approach**: Generative/CSS only — no pre-rendered frame sequences
- **Backend**: Supabase for email signups — new project/table, same pattern
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 16.2.1 | App framework, SSR, font optimization | Proven in project_horsecock at this exact version. App Router, next/font for Japanese font handling, image optimization. Lock to this version for parity. |
| React | 19.2.4 | UI rendering | Proven in project_horsecock. React Compiler auto-memoizes motion components (confirmed: no breaking changes in Motion v12 for React 19). |
| TypeScript | ^5 | Type safety | Proven in project_horsecock. Strict mode catches canvas ref misuse early. |
| Tailwind CSS | ^4 | Styling | Proven in project_horsecock. Use `@tailwindcss/postcss` — Tailwind 4 dropped the legacy PostCSS plugin. Dark monochrome palette maps cleanly to Tailwind custom tokens (CSS variables). |
| Motion | ^12.38.0 | Scroll-driven animations, entrance effects | Proven in project_horsecock. Import from `motion/react`. Handles scroll-parallax on the starfield overlay, whileInView for the definition section, AnimatePresence for language transitions. |
| Supabase JS | ^2.100.1 | Email signup (server action) | Proven in project_horsecock. Email capture only — no auth, no realtime. |
### Generative Art: Raw Canvas 2D (Recommended Over Alternatives)
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Canvas 2D API | browser native | Starfield / Milky Way river hero | No bundle cost. Horsecock proved the pattern: canvas ref + useEffect + rAF loop + DPR-aware sizing + touch detection. Canvas 2D handles 500-1500 stars at 60fps comfortably (verified: Canvas handles 50K elements at 55fps; the practical threshold for 60fps mobile is ~1500-2000 simple dots). |
| Seeded PRNG | (local utility) | Deterministic star placement | Copy `seededRandom` utility from project_horsecock. Prevents hydration mismatch: positions are computed identically on server and client from a fixed seed. Required for SSR correctness. |
### Typography
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| next/font/google | (bundled with Next.js) | Font loading with zero layout shift | Self-hosts fonts, eliminates Google DNS roundtrip, adds `font-display: swap`. CJK fonts must use `preload: false` — Next.js does not preload Japanese because each family splits into 100+ files. |
| Shippori Mincho | weights 400, 700 | Display/headline Japanese + English | Old-style Mincho designed for novel writing. Based on Tokyo Tsukiji Type. Supports `subsets: ['japanese', 'latin', 'latin-ext']`. Weights: 400/500/600/700/800. Celestial, literary aesthetic matches amanogawa's poetic tone better than Noto (which skews utilitarian). Use for `h1`, definition body, and Japanese kanji display. |
| Noto Serif JP | weights 400, 700 | Fallback / alternate kanji rendering | Superior CJK glyph coverage. 7 weights. Use as secondary if Shippori Mincho misses any characters in translation data. |
| Inter | (next/font/google) | UI chrome, labels, form fields | Proven in project_horsecock. Neutral, highly legible at small sizes. Language picker, email input, footer. |
### Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @supabase/supabase-js | ^2.100.1 | Email capture insert | Server Action on the signup form. No auth SDK features needed. |
| motion | ^12.38.0 | `useScroll`, `useTransform`, `AnimatePresence` | Scroll-parallax on the starfield layer, whileInView reveals on definition section, language swap transitions. Already in package.json from horsecock. |
### Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| ESLint + eslint-config-next | Linting | Match horsecock: `eslint: ^9`, `eslint-config-next: 16.2.1` |
| @types/react, @types/react-dom | TypeScript defs | `^19` for React 19 |
| @tailwindcss/postcss | Tailwind 4 PostCSS integration | Required — Tailwind 4 dropped old PostCSS plugin |
## Installation
# Core (identical to project_horsecock)
# Dev dependencies
## Alternatives Considered
### Generative Art Renderer
| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| Raw Canvas 2D | Three.js + @react-three/fiber | Three.js is 176KB gzipped (0.183.2 confirmed via bundlephobia API). R3F + drei add further weight. Total overhead ~300KB+ gzipped for a page that only needs 2D star dots. Overkill. The Constellations.tsx proof-of-concept in horsecock demonstrates Canvas 2D handles this use case completely. |
| Raw Canvas 2D | p5.js | p5.js core is ~800KB minified. Slow React integration via instance mode in useEffect. No advantage over raw Canvas for this use case — p5.js DX gains are for exploratory/interactive sketching, not production starfields. |
| Raw Canvas 2D | tsParticles / react-particles | Adds ~50-100KB. Config-driven approach gives less control over the density-band/river effect that defines the Milky Way visual metaphor. Custom Canvas code gives full control at zero cost. |
| Raw Canvas 2D | CSS-only (box-shadow trick) | Pure CSS starfields use DOM elements or box-shadow on a single element. Cannot achieve density gradients (bright core band, sparse edges). Interactivity (scroll parallax, twinkle) requires JavaScript anyway. Limited to ~200-300 "stars" before performance degrades. |
| Raw Canvas 2D | WebGL / GLSL shaders | Justified at 50K+ particles. This project needs 500-1500 stars. WebGL adds shader compilation, context management complexity, and difficult DPR handling. Canvas 2D is the right abstraction level. |
| Raw Canvas 2D | OffscreenCanvas + Web Worker | Valid optimization for CPU-heavy loops. Not needed here: 500-1500 circles per rAF frame is within Canvas 2D's budget on mobile. Add only if profiling reveals jank. |
### Typography
| Recommended | Alternative | Why Not |
|-------------|-------------|---------|
| Shippori Mincho | Playfair Display (horsecock's display font) | Playfair is Latin-only. No Japanese glyph support. Would need a separate Japanese font for kanji, causing visual inconsistency. Shippori Mincho covers both scripts. |
| Shippori Mincho | Noto Serif JP (as primary) | Noto is excellent but designed for universal coverage — utilitarian rather than literary. Shippori Mincho's old-style Mincho roots (Tokyo Tsukiji Type lineage) evoke classical Japanese printing, which matches the Tanabata mythology tone. |
| Shippori Mincho | System fonts (font-family: serif) | System serif fonts vary wildly across platforms and have no Japanese CJK coverage on many Windows installs. Unacceptable for a site whose headline word is 天の川. |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Three.js / @react-three/fiber | ~176KB gzipped for Three.js alone, plus R3F/drei overhead. The visual effect (stars in 2D space) does not require 3D math or a scene graph. | Raw Canvas 2D |
| p5.js | ~800KB minified. React integration is awkward (instance mode in useEffect to avoid global namespace). Zero advantages over native Canvas for a deterministic starfield. | Raw Canvas 2D |
| tsParticles / react-particles | Config-driven, ~50-100KB added weight. The Milky Way band density gradient requires custom positional math that config systems can't express cleanly. | Raw Canvas 2D |
| CSS-only starfield (box-shadow trick) | Cannot express spatial density gradients. No scroll parallax without JS anyway. Breaks down beyond ~300 elements. | Raw Canvas 2D |
| Playfair Display | Latin-only — cannot render 天の川 or Japanese translations. | Shippori Mincho |
| `preload: true` on Japanese fonts | Next.js will throw a warning and may not work correctly. CJK fonts split into 100+ files — preloading all is counterproductive. | `preload: false` in next/font config |
| framer-motion (legacy package) | Renamed to `motion`. Import from `motion/react`. `framer-motion` still works but is the legacy alias. | `import { motion } from "motion/react"` |
| GSAP | Additional dependency with licensing complexity for commercial use. Motion covers all scroll and entrance animation needs for this site. | motion |
## Stack Patterns by Variant
- Canvas 2D, full-viewport fixed canvas, z-index behind content
- Seed-based random star placement with X-axis density bias toward a diagonal band (simulating the celestial river)
- Stars: small filled circles with `globalAlpha` variation for brightness. No 8-pointed shapes needed (save that for named stars / Vega+Altair if featured)
- Twinkle: `0.15 + 0.08 * Math.sin(now * 0.001 + starIndex * PHI)` where PHI = golden ratio offset — prevents synchrony
- Mobile: halve particle count via `isTouchRef` pattern (proven in Constellations.tsx)
- Scroll parallax: Motion `useScroll` + `useTransform` on the canvas wrapper (same as Particles.tsx)
- `font-family: var(--font-shippori), serif` for all display text
- Shippori Mincho renders both Latin and CJK glyphs — no font stack switching mid-sentence
- Language direction: `dir={displayDir}` on the paragraph element (proven in Definition.tsx)
- Right-to-left languages (Arabic, Hebrew) in the language picker still need `dir="rtl"` — handled by the existing translation data structure
- Server Action pattern (same as horsecock) — no client-side Supabase calls
- `@supabase/supabase-js` createClient in a server-only module
- Table: `email_signups` with columns `email`, `source` (value: `"amanogawa"`), `created_at`
## Version Compatibility
| Package | Compatible With | Notes |
|---------|-----------------|-------|
| next@16.2.1 | react@19.2.4, react-dom@19.2.4 | Proven in project_horsecock. Do not mix Next 16 with React 18. |
| motion@^12.38.0 | react@19.x | Confirmed: no breaking changes in Motion 12 for React 19. React Compiler auto-memoizes motion components. Import from `motion/react`. |
| tailwindcss@^4 | next@16.x | Use `@tailwindcss/postcss` plugin — Tailwind 4 changed PostCSS integration. Old `tailwindcss/nesting` is gone. |
| @supabase/supabase-js@^2.100.1 | next@16.x, Server Actions | Works server-side in Next.js App Router. No edge runtime incompatibilities for this use case. |
| Shippori_Mincho (next/font) | next@16.x | Must use `preload: false` — CJK font preloading is broken/unsupported in next/font. Set `display: "swap"` explicitly. |
## Sources
- project_horsecock source code (`/Users/dfejza/Dev/project_horsecock`) — package.json, Constellations.tsx, Particles.tsx, Definition.tsx, fonts.ts — HIGH confidence (proven production patterns)
- bundlephobia API (`https://bundlephobia.com/api/size?package=three`) — three@0.183.2 gzip: 179,962 bytes (~176KB) — HIGH confidence
- Next.js GitHub PR #44594 ("Update subset validation in @next/font/google and fix CJK bug") — confirms preload:false required for Japanese — HIGH confidence
- SVG Genie benchmark (2025): Canvas 2D handles 50K elements at 55fps; WebGL handles 500K — MEDIUM confidence (benchmark methodology unverified)
- svggenie.com/blog/svg-vs-canvas-vs-webgl-performance-2025 — Canvas vs WebGL thresholds
- fontsource.org/fonts/shippori-mincho — weights [400,500,600,700,800], subsets [japanese, latin, latin-ext] — HIGH confidence
- WebSearch: Shippori Mincho description ("old-style Mincho for novel writers, based on Tokyo Tsukiji Type") — MEDIUM confidence
- motion.dev — React 19 compatibility, import from motion/react — HIGH confidence
- nextjs.org/docs/messages/google-fonts-missing-subsets — preload:false documentation for CJK — HIGH confidence
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->
## Project Skills

No project skills found. Add skills to any of: `.claude/skills/`, `.agents/skills/`, `.cursor/skills/`, or `.github/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
