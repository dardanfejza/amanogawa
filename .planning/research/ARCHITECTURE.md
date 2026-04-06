# Architecture Research

**Domain:** Single-page generative art website (celestial / Japanese cultural concept)
**Researched:** 2026-04-06
**Confidence:** HIGH — derived directly from the working reference project (project_horsecock) using the identical stack

---

## Standard Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     VISUAL LAYER STACK                           │
│  (fixed-positioned, full-viewport, pointer-events: none)         │
│                                                                   │
│  z-[2]  ┌─────────────────────────────────────────────────┐     │
│          │  StarfieldCanvas  (Canvas 2D, requestAnimFrame)  │     │
│          │  — star twinkle, constellation lines, mouse glow │     │
│          └─────────────────────────────────────────────────┘     │
│  z-[1]  ┌─────────────────────────────────────────────────┐     │
│          │  Spotlight  (div, radial-gradient on mousemove)  │     │
│          └─────────────────────────────────────────────────┘     │
│  z-[0]  ┌─────────────────────────────────────────────────┐     │
│          │  Particles  (Motion div, CSS float animation)    │     │
│          └─────────────────────────────────────────────────┘     │
├─────────────────────────────────────────────────────────────────┤
│             CONTENT LAYER  (relative z-10, scrollable)           │
│                                                                   │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────┐  ┌────────┐  │
│  │    Hero     │  │  Definition  │  │ EmailSignup│  │ Footer │  │
│  │  (section)  │  │  (section)   │  │ (section)  │  │        │  │
│  └─────────────┘  └──────────────┘  └────────────┘  └────────┘  │
│       ↑                  ↑                 ↑                      │
│  RiverCanvas       LanguagePicker     Supabase client             │
│  Typewriter        Typewriter         (anon key, direct insert)   │
│  ScrollMotion      localStorage                                   │
│                    CustomEvent bus                                │
├─────────────────────────────────────────────────────────────────┤
│                     DATA LAYER (static)                           │
│                                                                   │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐  │
│  │  translations.ts     │  │  ui-translations.ts              │  │
│  │  (word, text, origin │  │  (button labels, placeholders,   │  │
│  │   per language)      │  │   error strings per language)    │  │
│  └──────────────────────┘  └──────────────────────────────────┘  │
│                                                                   │
│  ┌──────────────────────┐  ┌──────────────────────────────────┐  │
│  │  random.ts           │  │  supabase.ts                     │  │
│  │  (seeded PRNG for    │  │  (createClient singleton with    │  │
│  │   SSR-safe art gen)  │  │   env vars, anon key only)       │  │
│  └──────────────────────┘  └──────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Component Responsibilities

| Component | Responsibility | Implementation |
|-----------|----------------|----------------|
| `StarfieldCanvas` | Generative Milky Way — river of stars, parallax drift | Canvas 2D + `requestAnimationFrame` loop, seeded PRNG for SSR safety |
| `Particles` | Floating star-dust particles across full page | Motion `div` + CSS `@keyframes float`, seeded positions |
| `Spotlight` | Soft radial glow following cursor | Fixed `div`, direct style mutation via RAF (no re-render) |
| `Hero` | Visible hero section — title, generative focal visual, scroll indicator | Client component, Motion entrance animations, `useScroll` |
| `RiverCanvas` | The Milky Way river art within the hero (replaces zodiac/SVG from horsecock) | Canvas 2D or SVG-based, self-contained, `"use client"` |
| `Definition` | Dictionary block — word, pronunciation, poetic text, language picker | Client component, `AnimatePresence` for language swap, localStorage for persistence |
| `Typewriter` | Character-by-character text reveal on intersection | IntersectionObserver + `setTimeout` chain, invisible spacer trick to pre-reserve height |
| `EmailSignup` | Email capture form — validation, Supabase insert, success state | Client component, `CustomEvent` listener for lang sync |
| `Marquee` | Scrolling ambient text strip | CSS-only `marquee` animation, listens to `lang-change` event |
| `Footer` | Copyright line | Server component (no interactivity) |

---

## Recommended Project Structure

```
src/
├── app/
│   ├── layout.tsx          # RootLayout — font variables, metadata, body
│   ├── page.tsx            # Page composition: visual layers + <main z-10>
│   └── globals.css         # CSS custom properties, @keyframes, utility classes
│
├── components/
│   ├── visual/             # Background layer — fixed, pointer-events-none
│   │   ├── StarfieldCanvas.tsx   # Generative Milky Way (Canvas 2D, RAF loop)
│   │   ├── Particles.tsx         # Floating star-dust (Motion + CSS float)
│   │   └── Spotlight.tsx         # Mouse radial glow (div, direct style mutation)
│   │
│   └── sections/           # Content layer — inside <main z-10>
│       ├── Hero.tsx              # Hero section with generative focal art
│       ├── Definition.tsx        # Dictionary block + language picker
│       ├── EmailSignup.tsx       # Email form + Supabase insert
│       ├── Marquee.tsx           # Scrolling ambient text
│       └── Footer.tsx            # Copyright
│
├── components/
│   └── ui/                 # Shared micro-components
│       └── Typewriter.tsx        # Intersection-triggered character reveal
│
├── data/
│   ├── translations.ts     # Per-language word/text/origin objects
│   └── ui-translations.ts  # Per-language UI strings (buttons, placeholders)
│
├── hooks/
│   └── useMousePosition.ts # RAF-throttled mouse tracking, touch detection
│
└── lib/
    ├── fonts.ts            # next/font/google definitions (display + body)
    ├── random.ts           # seededRandom() + r() rounding — SSR-safe PRNG
    └── supabase.ts         # createClient singleton (NEXT_PUBLIC_ env vars)
```

### Structure Rationale

- **`components/visual/`:** Separates fixed background layers from scrollable content. All visual layer components are `"use client"` and render outside `<main>`, establishing the z-index contract at the page level.
- **`components/sections/`:** Each section maps 1:1 to a page section (Hero, Definition, Signup, Footer). No routing needed — this is a single-page site.
- **`data/`:** Content lives as TypeScript objects, not API calls. Static at build time. No CMS, no fetch waterfall, no loading states for content.
- **`lib/random.ts`:** The seeded PRNG is architecturally critical — it ensures Canvas-drawn star positions are identical on server and client, eliminating hydration mismatch warnings.

---

## Architectural Patterns

### Pattern 1: Z-Index Layer Contract

**What:** All background visual components (`StarfieldCanvas`, `Particles`, `Spotlight`) are siblings of `<main>` in the JSX tree, positioned `fixed` with explicit z-index values. Content lives inside `<main className="relative z-10">`.

**When to use:** Any time you need visual layers that don't scroll with content (or scroll at a different rate via parallax). Keeps z-index management predictable — visual layers never exceed `z-[3]`, content starts at `z-10`, global overlays (grain, vignette) live at `z-[99–100]`.

**Trade-offs:** Simple and flat. The risk is forgetting `pointer-events-none` on visual layers — without it, background elements intercept clicks meant for content.

```typescript
// page.tsx — the canonical layer order
export default function Home() {
  return (
    <>
      <Particles />        {/* z-[0] — fixed, pointer-events-none */}
      <Spotlight />        {/* z-[1] — fixed, pointer-events-none */}
      <StarfieldCanvas />  {/* z-[2] — fixed, pointer-events-none */}
      <main className="relative z-10">
        <Hero />
        <Definition />
        <EmailSignup />
        <Marquee />
        <Footer />
      </main>
    </>
  );
}
```

### Pattern 2: Canvas 2D + RAF for Generative Art (not WebGL)

**What:** Use `<canvas>` with the 2D context and a `requestAnimationFrame` loop managed inside a `useEffect`. Cleanup via `cancelAnimationFrame` in the effect's return. Store mutable render state in `useRef` — never in React state.

**When to use:** Any animation that needs per-frame drawing: the starfield, constellation lines, star twinkle. The 2D API is simpler than WebGL for this complexity level, performs well at 60fps for particle counts under ~500, and doesn't require a GL context setup.

**Trade-offs:** WebGL would handle 10,000+ particles at 60fps but adds meaningful complexity (shaders, buffer management). For 50–200 stars the 2D Canvas API is the correct choice. THREE.js is overkill — no 3D geometry needed.

```typescript
// StarfieldCanvas.tsx — RAF loop pattern
export default function StarfieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    function draw() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      // ... draw stars, river, constellation lines
      rafRef.current = requestAnimationFrame(draw);
    }
    rafRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[2]"
    />
  );
}
```

### Pattern 3: CustomEvent Bus for Language Sync (no global state)

**What:** When the language picker in `Definition` changes the selected language, it fires `window.dispatchEvent(new CustomEvent("lang-change", { detail: code }))`. Components that need the language (`EmailSignup`, `Marquee`) add a listener in `useEffect`. Persistence is via `localStorage`.

**When to use:** Cross-component state where a full state manager (Zustand, Context) would be overkill. Works because language changes are infrequent user actions, not continuous data flow.

**Trade-offs:** CustomEvents are a global side-channel — harder to trace in devtools than React state. Acceptable for one signal across two consumers. Do not extend this pattern; if language state grows, migrate to React Context.

```typescript
// Sender (Definition.tsx)
window.dispatchEvent(new CustomEvent("lang-change", { detail: t.code }));

// Receiver (EmailSignup.tsx, Marquee.tsx)
useEffect(() => {
  function onLangChange(e: Event) {
    setLangCode((e as CustomEvent).detail || "en");
  }
  window.addEventListener("lang-change", onLangChange);
  return () => window.removeEventListener("lang-change", onLangChange);
}, []);
```

### Pattern 4: Seeded PRNG for SSR-Safe Art Generation

**What:** Star positions, particle positions, and constellation layouts are generated at module load time using a deterministic seeded PRNG (`Math.sin(seed) * 10000`). The same seed always produces the same positions, ensuring server-rendered HTML matches the hydrated client output.

**When to use:** Any generated art element that renders on initial paint and must not cause hydration mismatch. If you used `Math.random()`, positions would differ between server render and client hydration, producing a React error.

**Trade-offs:** Positions are fixed at build time — not truly random per visitor. For a starfield this is imperceptible. The constraint is a feature: the Milky Way river looks the same to every visitor, which is appropriate for a designed art piece.

```typescript
// lib/random.ts
export function seededRandom(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// Usage at module level (outside component, runs once)
const stars = Array.from({ length: 150 }, (_, i) => ({
  x: seededRandom(i * 3 + 1) * 100,
  y: seededRandom(i * 3 + 2) * 100,
  size: seededRandom(i * 3 + 3) * 2 + 0.5,
}));
```

### Pattern 5: Direct Style Mutation for High-Frequency Events

**What:** Mouse-position-following effects (`Spotlight`, canvas mouse glow) update via `element.style.property = value` inside a `requestAnimationFrame` callback, not via React state. This avoids triggering React re-renders on every `mousemove`.

**When to use:** Any effect that must respond at 60fps to `mousemove`. Setting React state on `mousemove` causes 60 re-renders/second — perceptible jank.

**Trade-offs:** Bypasses React's rendering model; the element must be accessed via `useRef`. Acceptable and correct for this use case — it is the standard pattern for cursor-following effects.

---

## Data Flow

### Initial Paint Flow

```
Next.js Server
    ↓ (SSR — layout + page render)
RootLayout — injects font CSS variables, sets <html lang>
    ↓
page.tsx — renders visual layer siblings + <main>
    ↓
Visual layers: Particles (seeded), Spotlight (mouse-only), StarfieldCanvas (seeded)
    ↓
Content sections: Hero, Definition (English default), EmailSignup, Marquee, Footer
    ↓
Client hydration — "use client" components attach event listeners, start RAF loops
    ↓
localStorage — Definition reads saved language code, sets lang state if present
```

### Language Change Flow

```
User clicks language in Definition's LanguagePicker
    ↓
selectLang(t) in Definition
    ↓ (simultaneously)
    ├─ setLang(t)             — updates Definition display text
    ├─ localStorage.setItem() — persists for next visit
    └─ window.dispatchEvent("lang-change", { detail: code })
            ↓
    EmailSignup listener → setLangCode() → re-renders with translated UI strings
    Marquee listener → setLangCode() → re-renders with translated marquee text
```

### Email Signup Flow

```
User submits form in EmailSignup
    ↓
Client-side validation (regex)
    ↓ (if valid)
supabase.from("signups").insert({ email, lang: langCode })
    ↓ (Supabase anon key — RLS policy must allow INSERT, block SELECT)
    ├─ success → setSubmitted(true) → show thank-you state
    └─ error (non-duplicate) → setError() → show error message
       (duplicate 23505 → treat as success — idempotent UX)
```

### Generative Art Data Flow (StarfieldCanvas)

```
Module load (once, at import time)
    ↓
seededRandom() → generate star positions, river path, twinkle seeds (all deterministic)
    ↓
Component mounts → useEffect starts RAF loop
    ↓ (per frame at 60fps)
ctx.clearRect() → draw river gradient → draw stars → draw mouse glow
    ↓
useRef values (mouseRef, scrollY) — read from DOM/events, never set in React state
    ↓
requestAnimationFrame(draw) — loops indefinitely until unmount
```

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0–1k users | Current architecture is correct. Supabase free tier handles it. No changes needed. |
| 1k–100k users | Supabase handles this at Pro tier. Consider rate limiting email inserts (Supabase RLS + per-IP limits). Static assets (fonts, JS) should be CDN-cached — Vercel handles this automatically. |
| 100k+ users | Email list becomes valuable; migrate to a proper ESP (Mailchimp, Resend) and use Supabase only as a relay. The site itself remains static — no backend scaling needed. |

### Scaling Priorities

1. **First bottleneck:** Supabase insert rate on viral traffic. Fix: add a duplicate-email deduplication check at the DB level (unique constraint on `email` column — already handled by the `23505` catch) and add Supabase RLS to block abuse.
2. **Second bottleneck:** Canvas performance on low-end mobile. Fix: reduce star count and skip every-other-frame on devices with `navigator.hardwareConcurrency <= 2` or when `prefers-reduced-motion` is set.

---

## Anti-Patterns

### Anti-Pattern 1: Setting React State on Every mousemove

**What people do:** `const [mousePos, setMousePos] = useState({ x: 0, y: 0 })` updated in a `mousemove` listener.

**Why it's wrong:** Causes 60 re-renders/second. On a site with multiple client components, this triggers cascading re-renders of the visual layer tree, dropping frames.

**Do this instead:** Store mouse position in `useRef` and read it directly in the RAF draw loop. For Motion-driven effects, use `useMotionValue` which updates outside React's render cycle.

### Anti-Pattern 2: Using Math.random() for Art Generation

**What people do:** `const stars = Array.from({ length: 100 }, () => ({ x: Math.random() * 100 }))` inside or outside the component.

**Why it's wrong:** If evaluated during SSR, values differ from client hydration → React hydration error in the console and potential visual flicker. If inside the component body, regenerates on every render.

**Do this instead:** Use `seededRandom(seed)` from `lib/random.ts` at module level (outside the component), so it runs once and produces identical values on server and client.

### Anti-Pattern 3: Z-Index Without a Contract

**What people do:** Add `z-50` to a new component to "fix" it being hidden, starting z-index inflation.

**Why it's wrong:** Background canvas at `z-[2]`, content at `z-10`, a new component at `z-50`, noise overlay at `z-[100]` — order breaks down within one ticket.

**Do this instead:** Establish the z-index tiers in page.tsx and document them:
- `z-[0]` — Particles (rearmost background)
- `z-[1]` — Spotlight (mouse glow)
- `z-[2]` — StarfieldCanvas (constellation/stars)
- `z-10` — Content (main)
- `z-50` — UI overlays (language picker dropdown)
- `z-[99]` — Vignette (CSS `body::after`)
- `z-[100]` — Grain noise (CSS `body::before`)

### Anti-Pattern 4: Fetching Translation Data from an API

**What people do:** `fetch("/api/translations?lang=ja")` in the Definition component, adding loading states, error boundaries, and a round-trip latency before text appears.

**Why it's wrong:** Translation data is static and known at build time. An API call adds latency, loading UI complexity, and a failure mode for what is essentially a bundled string lookup.

**Do this instead:** Import translations as TypeScript module constants. They bundle with the app at zero runtime cost. Language switching is instant because all translations are already in memory.

### Anti-Pattern 5: Blocking the Hero with Art Initialization

**What people do:** Run heavy generative art setup synchronously during render, or await an async operation before the Hero section mounts.

**Why it's wrong:** Delays First Contentful Paint. The hero section (the site's emotional core) must render immediately, even if the canvas is still blank.

**Do this instead:** The canvas starts blank and begins drawing in `useEffect` (after paint). The Hero section's title text and layout are immediately visible. The generative art layers in as the RAF loop starts — this is imperceptible to users and correct behavior.

---

## Integration Points

### External Services

| Service | Integration Pattern | Notes |
|---------|---------------------|-------|
| Supabase | `createClient` singleton in `lib/supabase.ts`, anon key only, direct table insert from client component | Never use service role key on client. Set RLS: allow INSERT, deny SELECT for anon. Unique constraint on `email` column to prevent duplicate signups. |
| Next.js Google Fonts | `next/font/google` in `lib/fonts.ts`, injected as CSS variables in `layout.tsx` | Use `display: "swap"` to avoid invisible text during font load. Font variables (`--font-playfair`, `--font-inter`) referenced in `globals.css` `@theme` block. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| `Definition` → `EmailSignup` | `CustomEvent("lang-change")` on `window` | One-way. Definition is the source of truth for selected language. EmailSignup is a passive listener. |
| `Definition` → `Marquee` | Same `CustomEvent("lang-change")` | Same pattern — both components subscribe independently. |
| `page.tsx` → visual layer components | Props-free — each visual component is self-contained | StarfieldCanvas, Particles, and Spotlight own their own state and event listeners. No props passed from page. |
| `lib/random.ts` → visual components | Module import — functions called at module level | Must remain a pure function with no side effects. Changing the seeded values changes all art positions. |
| `data/translations.ts` → `Definition` | Direct import | No async. Bundle-included. `Translation` type is the contract. |
| `data/ui-translations.ts` → `EmailSignup`, `Marquee` | `getUiStrings(langCode)` function call | Stateless lookup — takes lang code, returns string record. No mutation. |

---

## Build Order (Suggested Phase Sequence)

Based on component dependencies, build in this order to ensure each layer is testable before the next:

1. **Foundation** — `lib/` utilities (fonts, random, supabase), `globals.css` design tokens, `layout.tsx`
2. **Static structure** — `page.tsx` shell with placeholder sections, mobile-first layout, responsive grid
3. **Generative art** — `StarfieldCanvas` (the site's primary visual identity) — get this right before layering UI on top
4. **Supporting visual layers** — `Particles`, `Spotlight` (simpler, but depend on the z-index contract established in step 2)
5. **Hero section** — `Hero` with Motion entrance animations and scroll indicator
6. **Definition section** — `Definition`, `Typewriter`, `data/translations.ts`, `data/ui-translations.ts`, language picker
7. **Email signup** — `EmailSignup` with Supabase integration, lang sync via CustomEvent
8. **Polish** — `Marquee`, `Footer`, grain/vignette CSS effects, scroll animations, `prefers-reduced-motion` handling

The art layer (step 3) is deliberately before the sections (steps 5–8) because it establishes the visual contract against which all UI decisions are made. Building the UI first risks designing sections that clash with the star/river aesthetic.

---

## Sources

- Reference project source code: `/Users/dfejza/Dev/project_horsecock/src/` — direct inspection (HIGH confidence)
- Package versions: `/Users/dfejza/Dev/project_horsecock/package.json` — Next.js 16.2.1, React 19.2.4, Motion 12.38.0, @supabase/supabase-js 2.100.1 (HIGH confidence)
- Project requirements: `/Users/dfejza/Dev/project_amanogawa/.planning/PROJECT.md` (HIGH confidence)
- Canvas 2D vs WebGL decision: validated against reference project's use of `canvas.getContext("2d")` in Constellations.tsx (HIGH confidence)
- Z-index layering: validated against reference project's `fixed inset-0 z-[0/1/2]` + `relative z-10` pattern (HIGH confidence)

---

*Architecture research for: single-page generative art website (amanogawa)*
*Researched: 2026-04-06*
