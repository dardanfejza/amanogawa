# Phase 1: Foundation & Design System - Research

**Researched:** 2026-04-06
**Status:** Complete
**Method:** Reference project analysis (project_horsecock) + stack documentation review

## Summary

Phase 1 scaffolds the Next.js app, establishes design tokens, typography, seeded PRNG, and responsive layout. The reference project (`project_horsecock`) uses the identical stack and provides proven patterns for every foundation concern. This research documents the exact patterns to replicate, adapted for amanogawa's silver/white/gray palette (replacing horsecock's gold palette).

## 1. Project Scaffolding (FOUN-01)

### Proven Pattern (project_horsecock)

The reference project was created with `create-next-app` and uses:
- **Next.js 16.2.1** with App Router (`src/app/` directory structure)
- **React 19.2.4** + **react-dom 19.2.4**
- **Tailwind CSS ^4** via `@tailwindcss/postcss` (NOT the legacy PostCSS plugin)
- **Motion ^12.38.0** (import from `motion/react`, NOT `framer-motion`)
- **@supabase/supabase-js ^2.100.1**
- **TypeScript ^5** with strict mode

### File Structure to Replicate

```
src/
  app/
    globals.css      # CSS custom properties + @theme inline + body styles
    layout.tsx       # RootLayout with font variables + metadata
    page.tsx         # Single-page composition (section placeholders for Phase 1)
  lib/
    fonts.ts         # next/font/google exports with CSS variable names
    random.ts        # seededRandom() + rounding utility
    supabase.ts      # createClient with env vars
  components/        # Empty in Phase 1 (populated in later phases)
```

### Config Files to Replicate

- `next.config.ts` — empty config object (no custom settings needed)
- `tsconfig.json` — strict mode, bundler moduleResolution, `@/*` path alias to `./src/*`
- `postcss.config.mjs` — `{ plugins: { "@tailwindcss/postcss": {} } }`
- `eslint.config.mjs` — `eslint-config-next` with core-web-vitals and typescript

### package.json Dependencies (exact versions)

```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.100.1",
    "motion": "^12.38.0",
    "next": "16.2.1",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.2.1",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

## 2. Dark Celestial Color Palette (FOUN-02, FOUN-03)

### Horsecock Pattern (gold-based, DO NOT USE)

Horsecock uses gold (`#D4AF37`), gold-light (`#F5E6A3`), gold-dark (`#8B7021`) as accent colors.

### Amanogawa Palette (silver/white/gray)

Replace gold with a silver/white/gray celestial palette. Recommended tokens:

| Token | Value | Purpose |
|-------|-------|---------|
| `--background` | `#06060C` | Deep near-black (slightly bluer than horsecock's `#0A0A0F`) |
| `--foreground` | `#E8E8F0` | Off-white with cool tint |
| `--silver` | `#C0C0D0` | Primary accent (replaces gold) |
| `--silver-light` | `#E0E0F0` | Highlight accent |
| `--silver-dark` | `#707088` | Muted accent |
| `--bg-secondary` | `#0E0E18` | Card/section backgrounds |
| `--bg-card` | `#14142A` | Elevated surface |
| `--text-secondary` | `#8888A0` | Secondary text |

### CSS Architecture (proven pattern)

```css
/* globals.css */
@import "tailwindcss";

:root {
  --background: #06060C;
  --foreground: #E8E8F0;
  /* ... all tokens ... */
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-silver: var(--silver);
  /* ... map to Tailwind ... */
  --font-display: var(--font-shippori);
  --font-body: var(--font-inter);
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-body), system-ui, sans-serif;
  overflow-x: hidden;
}
```

The `@theme inline` block is Tailwind CSS 4's mechanism for registering custom design tokens. This makes `bg-silver`, `text-foreground`, `font-display` etc. available as Tailwind utility classes.

## 3. Typography System (FOUN-06)

### Shippori Mincho (Display + Japanese)

- **Package:** `Shippori_Mincho` from `next/font/google`
- **Weights:** 400, 700 (minimum needed; 500, 600, 800 available)
- **Subsets:** `['latin']` (Japanese is auto-loaded by Next.js for CJK fonts)
- **CRITICAL:** `preload: false` — CJK fonts split into 100+ files; preloading breaks
- **CSS variable:** `--font-shippori`
- **Display:** `swap`

### Inter (Body + UI)

- Same as horsecock: `subsets: ['latin']`, `display: 'swap'`, variable `--font-inter`

### Font File Pattern

```typescript
// src/lib/fonts.ts
import { Shippori_Mincho, Inter } from "next/font/google";

export const shippori = Shippori_Mincho({
  variable: "--font-shippori",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,  // MANDATORY for CJK
});

export const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});
```

### Layout Integration

```tsx
// layout.tsx
<html lang="ja" className={`${shippori.variable} ${inter.variable} antialiased`}>
```

Note: `lang="ja"` since the primary content word is Japanese. This helps browsers select correct CJK font rendering.

## 4. Seeded PRNG (FOUN-04)

### Proven Pattern (project_horsecock)

```typescript
// src/lib/random.ts
/** Deterministic pseudo-random to avoid SSR/client hydration mismatch */
export function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/** Round to `d` decimal places */
export const r = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
```

This is a simple LCG-style PRNG. The `Math.sin(seed) * 10000` pattern produces deterministic float values for any integer seed. The rounding utility prevents floating-point drift between server and client renders.

**Why this matters:** Canvas star positions computed during SSR must match exactly on client hydration. Without seeded PRNG, `Math.random()` produces different values server vs. client, causing React hydration warnings.

Copy this verbatim — it is proven and correct.

## 5. Responsive Layout (FOUN-05)

### Horsecock Page Structure

```tsx
// page.tsx
<>
  {/* Background layers (fixed, z-0) */}
  <Particles />
  <Spotlight />
  <Constellations />
  {/* Content (relative, z-10) */}
  <main className="relative z-10">
    <Hero />
    <Definition />
    <EmailSignup />
    <Marquee />
    <Footer />
  </main>
</>
```

### Phase 1 Adaptation

For Phase 1, create placeholder sections that demonstrate the layout reflows correctly:

```tsx
<main className="relative z-10">
  {/* Hero placeholder */}
  <section className="min-h-screen flex items-center justify-center">
    <h1 className="font-display text-4xl md:text-6xl lg:text-8xl">天の川</h1>
  </section>
  {/* Definition placeholder */}
  <section className="py-24 px-4 max-w-2xl mx-auto">
    <p className="font-body text-lg">Definition section</p>
  </section>
  {/* Signup placeholder */}
  <section className="py-24 px-4 max-w-md mx-auto">
    <p className="font-body text-lg">Email signup section</p>
  </section>
  {/* Footer placeholder */}
  <footer className="py-12 px-4 text-center">
    <p className="font-body text-sm text-text-secondary">Footer</p>
  </footer>
</main>
```

Mobile-first approach: base styles target mobile, `md:` and `lg:` breakpoints add desktop sizing.

## 6. Supabase Client (FOUN-01)

### Proven Pattern

```typescript
// src/lib/supabase.ts
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
```

### Environment Variables

Create `.env.local` template (`.env.example`):
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

## 7. Visual Polish Elements (from horsecock, adapted)

### Grain Overlay

Horsecock uses a `body::before` SVG noise overlay at 4% opacity. This adds film-grain texture. Copy pattern with same opacity — works regardless of palette.

### Vignette

Horsecock uses a `body::after` radial gradient vignette. Adapt background color from `rgba(10, 10, 15, ...)` to match amanogawa's `--background` value.

### Shimmer Animation

Horsecock's `.text-shimmer` uses gold gradient. Adapt to silver:
```css
.text-shimmer {
  background: linear-gradient(
    90deg,
    var(--foreground) 0%,
    var(--foreground) 35%,
    var(--silver-light) 45%,
    var(--silver) 50%,
    var(--silver-light) 55%,
    var(--foreground) 65%,
    var(--foreground) 100%
  );
  /* ... rest unchanged ... */
}
```

### Reduced Motion

Copy horsecock's `@media (prefers-reduced-motion: reduce)` block verbatim — it disables all animations globally.

## 8. Key Differences from Horsecock

| Aspect | Horsecock | Amanogawa |
|--------|-----------|-----------|
| Display font | Playfair Display (Latin) | Shippori Mincho (Latin + CJK) |
| Accent palette | Gold (#D4AF37) | Silver (#C0C0D0) |
| html lang | `en` | `ja` |
| Font preload | Default (true) | `preload: false` for Shippori Mincho |
| Body font | Inter (same) | Inter (same) |
| Background | #0A0A0F | #06060C (slightly deeper/bluer) |

## Validation Architecture

### Unit Verifications
- `npm run build` succeeds with zero errors
- `npm run dev` starts without warnings
- Browser DevTools shows all CSS custom properties resolving
- No hydration mismatch warnings in browser console

### Integration Checks
- Shippori Mincho renders 天の川 correctly (no tofu/missing glyphs)
- Inter renders "amanogawa" Latin text
- `seededRandom(42)` produces identical value in Node.js and browser console
- Responsive breakpoints trigger correctly (resize browser)

---

## RESEARCH COMPLETE

All foundation patterns are proven in the reference project. Adaptation is mechanical: palette swap (gold→silver), font swap (Playfair→Shippori Mincho with preload:false), and lang attribute change (en→ja). No unknowns or blockers.
