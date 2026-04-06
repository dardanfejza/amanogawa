# Pitfalls Research

**Domain:** Generative art / single-page showcase website (Milky Way theme)
**Stack:** Next.js 16, React 19, Tailwind CSS 4, Motion, Supabase
**Researched:** 2026-04-06
**Confidence:** HIGH (most pitfalls verified against official docs and multiple sources)

---

## Critical Pitfalls

### Pitfall 1: React State Driving Animation Loop (Frame-Rate Killer)

**What goes wrong:**
Storing animation data (particle positions, time offsets, frame counters) in React `useState` triggers the reconciliation cycle every ~16ms. Each state update causes a re-render and a DOM commit, blocking the main thread and producing consistent frame drops below 30fps even on desktop.

**Why it happens:**
Developers reach for `useState` out of habit. It feels correct — the animation is "state." The mistake only becomes obvious under profiling, not during early development with a small particle count.

**How to avoid:**
- Store all mutable animation values in `useRef` — refs mutate without triggering renders.
- Run the animation loop entirely inside a single `useEffect` with an RAF (requestAnimationFrame) loop.
- Cancel RAF in the `useEffect` cleanup function: `return () => cancelAnimationFrame(rafId)`.
- Never call `setState` inside a `requestAnimationFrame` callback for per-frame data.

```typescript
// Correct pattern
const animRef = useRef<number>(0);
const particlesRef = useRef<Particle[]>([]);

useEffect(() => {
  function loop() {
    update(particlesRef.current); // mutate ref directly
    draw(ctx);
    animRef.current = requestAnimationFrame(loop);
  }
  animRef.current = requestAnimationFrame(loop);
  return () => cancelAnimationFrame(animRef.current);
}, []); // empty deps — runs once
```

**Warning signs:**
- React DevTools Profiler shows renders firing at 60Hz.
- Chrome Performance tab shows long "Scripting" bars on the main thread during animation.
- CPU usage climbs to 80-100% on a particle scene with fewer than 500 particles.

**Phase to address:** Foundation / Canvas setup phase (build this correctly from day one; retrofitting is expensive).

---

### Pitfall 2: Mobile Particle Count Mismatch

**What goes wrong:**
A scene tuned on a MacBook Pro (discrete GPU, 120Hz display, active cooling) destroys mobile frame rate. A 2,000-particle WebGL scene at 60fps on desktop runs at 8fps on a budget Android phone. Battery drain causes thermal throttling, which makes it worse over time.

**Why it happens:**
Mobile GPUs are severely memory-bandwidth constrained compared to desktop. Developers test on desktop Chrome mobile emulation, which simulates viewport but NOT GPU capability.

**How to avoid:**
- Default particle count to ≤ 300 for canvas 2D scenes; ≤ 1,000 for WebGL.
- Use `navigator.hardwareConcurrency` and screen pixel ratio as a proxy for device tier.
- Implement a device-tier detection at startup: `window.devicePixelRatio > 1` + `navigator.hardwareConcurrency >= 4` = mid-tier; adjust particle count accordingly.
- Cap canvas resolution at 1x pixel ratio on mobile (`canvas.width = rect.width` not `rect.width * dpr` unless necessary).
- Test on a real budget Android device, not DevTools emulation.

**Warning signs:**
- `window.devicePixelRatio >= 2` combined with particle count > 500 and no adaptive scaling.
- No conditional logic on particle count based on device capability.
- "Works great on my Mac" is reported before mobile testing.

**Phase to address:** Generative art / animation phase — adaptive quality must be part of the initial implementation spec, not a later optimisation pass.

---

### Pitfall 3: "use client" Boundary Too High, Killing SSR/Bundle Benefits

**What goes wrong:**
The Canvas component needs `useEffect` and browser APIs, so `"use client"` is placed at the top of the page component or a high-level layout wrapper. This opts the entire page tree into client-side rendering, destroying the 30-40% bundle reduction that React Server Components provide in Next.js 16. The page also loses server-side metadata generation.

**Why it happens:**
React 19 with Next.js App Router requires that any component using `useEffect`, `useState`, or DOM APIs be a Client Component. The simplest fix — which also breaks SSR — is adding `"use client"` to the nearest parent.

**How to avoid:**
- Create a minimal `<StarCanvas />` or `<MilkyWayScene />` leaf component marked `"use client"`.
- Keep the page (`page.tsx`) as a Server Component — it handles metadata, layout structure, and passes data down as props.
- A Server Component CAN render a Client Component child. A Client Component CANNOT import a Server Component.
- Pattern: `page.tsx` (Server) → `<HeroSection />` (Server) → `<StarCanvas />` (Client, leaf).

**Warning signs:**
- `"use client"` appears at the top of `app/page.tsx` or `app/layout.tsx`.
- `generateMetadata` is absent or returns static hardcoded values.
- Next.js build output shows the root page as a Client Component.

**Phase to address:** Foundation / Next.js architecture phase — set the component boundary architecture before writing any animation code.

---

### Pitfall 4: WebGL Context Exhaustion ("Too Many Active WebGL Contexts")

**What goes wrong:**
Browsers impose a hard limit of 8-16 active WebGL contexts per page (Chrome: 16, Safari: 8). Hot-module-reloading during development, route transitions, or unmounting/remounting canvas components without properly calling `renderer.dispose()` exhausts contexts. The browser silently drops the oldest context, causing the star field to go black.

**Why it happens:**
WebGL context creation is visible; context destruction is not automatically triggered by removing the canvas from the DOM. Three.js / R3F objects (geometries, materials, textures) hold GPU memory that must be explicitly released.

**How to avoid:**
- Always call `renderer.dispose()` in `useEffect` cleanup.
- If using Three.js directly, call `geometry.dispose()`, `material.dispose()`, `texture.dispose()` on all scene objects before unmounting.
- In development, watch for the Chrome console warning: `"WARNING: Too many active WebGL contexts. Oldest context will be lost"`.
- Consider using React Three Fiber (R3F) which handles context lifecycle more safely, or using a single persistent canvas.

**Warning signs:**
- Browser console shows context-lost warnings during HMR.
- Star field goes blank after navigating away and back.
- Memory usage climbs monotonically during dev-mode hot reloads.

**Phase to address:** Generative art / animation phase — cleanup must be implemented at the same time as initialization.

---

### Pitfall 5: Japanese Font Order Breaks Latin Rendering

**What goes wrong:**
Japanese fonts contain Latin/ASCII glyphs (often poorly spaced or at different visual weight). If the Japanese font is listed FIRST in `font-family`, the browser uses Japanese-font Latin glyphs for all ASCII text, producing incorrect proportions, wrong weight matching, and disrupted kerning — even when a Latin font is explicitly specified.

**Why it happens:**
The CSS font stack is evaluated left-to-right. If Font A contains the requested glyph (even poorly), the browser uses Font A and never falls through to Font B for that character.

**How to avoid:**
- Always list the Latin/display font BEFORE the Japanese font: `font-family: 'Your-Latin-Font', 'Noto Sans JP', sans-serif`.
- Use `unicode-range` in `@font-face` to explicitly scope each font to its character set — this is the most reliable fix.
- For line-height: Japanese text needs `line-height: 1.7` vs Latin `line-height: 1.4`. Apply different values per language context using `lang` attribute or scoped CSS.

```css
/* Correct stack — Latin first */
body {
  font-family: 'Inter', 'Noto Sans JP', sans-serif;
}

/* Better: unicode-range scoping */
@font-face {
  font-family: 'NotoJP';
  src: url('/fonts/NotoSansJP.woff2');
  unicode-range: U+3000-9FFF, U+FF00-FFEF; /* CJK only */
}
```

**Warning signs:**
- Latin text appears slightly heavier or differently spaced than the design mockup.
- Letter-spacing looks wrong for ASCII characters on the live site.
- The Japanese font name appears before a Latin font name in any `font-family` declaration.

**Phase to address:** Typography / styling phase — establish font stacks in the design system before building components.

---

### Pitfall 6: Supabase RLS Disabled on the Signup/Waitlist Table

**What goes wrong:**
Supabase creates tables with RLS disabled by default. Any visitor with the (public) anon key can read all submitted emails directly via the Supabase REST API. This is a data exposure incident — waitlist emails are PII.

**Why it happens:**
The anon key is intentionally public (it's required in `NEXT_PUBLIC_` env vars for client-side Supabase calls). Developers assume the key provides access control. It does not — RLS does.

**How to avoid:**
- Enable RLS immediately when creating the waitlist/signup table: `ALTER TABLE signups ENABLE ROW LEVEL SECURITY;`
- Add an INSERT-only policy allowing anonymous users to submit (but not read): `CREATE POLICY "anon_insert" ON signups FOR INSERT TO anon WITH CHECK (true);`
- Add NO SELECT policy for anonymous users — this prevents data reads.
- NEVER expose `service_role` key in any `NEXT_PUBLIC_` or client-side variable.
- Verify from the client SDK (not the SQL Editor, which bypasses RLS).

**Warning signs:**
- `supabase.from('signups').select('*')` succeeds from the browser console with no auth.
- No RLS policies are visible in the Supabase dashboard for the table.
- Environment has `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` as a variable name.

**Phase to address:** Backend / form phase — enable RLS before the table goes live, even in staging.

---

### Pitfall 7: Scroll-Triggered Animations Using Scroll Event Listeners

**What goes wrong:**
Attaching animation triggers to the `window` scroll event fires dozens to hundreds of times per second during fast scrolling. Running layout-dependent calculations (getBoundingClientRect, offsetTop) inside these handlers forces layout reflow on every scroll tick, causing severe jank and dropped frames.

**Why it happens:**
`window.addEventListener('scroll', handler)` is the obvious, familiar API. The performance problem is non-obvious until profiling.

**How to avoid:**
- Use `IntersectionObserver` for triggering animations when elements enter the viewport — it fires asynchronously off the main thread.
- Use Motion's `useInView` hook or scroll-linked animation primitives, which are built on IntersectionObserver/native scroll timelines.
- Animate only `transform` and `opacity` — NEVER `top`, `left`, `width`, `height`, `margin` (these trigger layout recalculation).
- Consider CSS `@scroll-timeline` / scroll-driven animations for simple parallax — these are fully hardware-accelerated with no JavaScript overhead.

**Warning signs:**
- `window.addEventListener('scroll', ...)` appears in any component.
- `getBoundingClientRect()` is called inside a scroll handler.
- Chrome Performance tab shows "Layout" tasks firing continuously during scroll.

**Phase to address:** Animation / scroll effects phase — establish the correct pattern before implementing any scroll-triggered animation.

---

## Moderate Pitfalls

### Pitfall 8: Canvas Not Sized for Device Pixel Ratio (Blurry on Retina)

**What goes wrong:**
The canvas is sized to CSS pixels (`canvas.width = container.offsetWidth`) without multiplying by `window.devicePixelRatio`. On Retina/HiDPI displays, the art renders blurry — a serious problem for a visual showcase site.

**Prevention:**
```typescript
const dpr = Math.min(window.devicePixelRatio, 2); // cap at 2x, not 3x (memory)
canvas.width = rect.width * dpr;
canvas.height = rect.height * dpr;
ctx.scale(dpr, dpr); // or set canvas CSS size separately
```
Cap at 2x (`Math.min(dpr, 2)`) — 3x pixel ratio on some phones quadruples texture memory with marginal visual improvement.

**Phase to address:** Canvas setup phase.

---

### Pitfall 9: Motion/Framer Motion AnimatePresence Fragment Wrapping

**What goes wrong:**
Wrapping multiple animated children in a React Fragment (`<>...</>`) inside `<AnimatePresence>` silently breaks exit animations. Elements disappear instantly rather than animating out.

**Why it happens:**
AnimatePresence tracks children by key. Fragments are transparent to React's reconciler and don't forward keys correctly.

**Prevention:**
Use an array or a real DOM/component wrapper with a `key` prop inside `<AnimatePresence>`. Never use `<>` directly.

**Phase to address:** Animation / UI phase.

---

### Pitfall 10: Motion Overkill on Low-End Devices (No `prefers-reduced-motion`)

**What goes wrong:**
The site plays full particle animations and scroll effects for users who have explicitly set "reduce motion" in their OS accessibility settings. This is both an accessibility violation (WCAG 2.3.3) and a UX failure — vestibular disorder sufferers may experience nausea.

**Prevention:**
- Check `prefers-reduced-motion` via CSS media query AND JavaScript `window.matchMedia('(prefers-reduced-motion: reduce)')`.
- When active: pause or stop the canvas animation entirely, show a static star-field image, reduce Motion transitions to instant or 0.1s fade.
- Motion's `useReducedMotion()` hook detects the OS preference automatically.

**Phase to address:** Accessibility hardening phase (but design for it from the start — retrofitting motion toggles is painful).

---

### Pitfall 11: Dark Theme Pure-Black Background Causing Eye Strain and Halo Effect

**What goes wrong:**
Using `#000000` pure black as the background with white or bright star glows creates "halation" — a visual vibration that strains eyes, particularly on OLED screens. It also breaks the aesthetic for the space/Milky Way theme which should feel like a deep-space dark (not maximum contrast).

**Prevention:**
- Use a deep near-black (`#09090f`, `#0a0a18`, `#050510`) rather than pure black.
- For text on dark: use off-white (`#E8E8F0`) rather than `#FFFFFF`.
- Secondary text: minimum 4.5:1 contrast ratio per WCAG AA — verify with a contrast checker.
- Glow effects (`text-shadow`, canvas bloom) must account for the surrounding dark value, not assume black.

**Phase to address:** Design system / color phase.

---

### Pitfall 12: SEO Invisibility for Canvas-Rendered Content

**What goes wrong:**
Googlebot cannot see anything rendered inside a `<canvas>` element. If the primary content (project descriptions, artist statement) is drawn onto the canvas or only appears as canvas overlays, it is completely invisible to search engines and social preview scrapers.

**Prevention:**
- All meaningful text content must exist in the HTML DOM (even if visually overlaid by canvas layers).
- Use Next.js `generateMetadata` in `page.tsx` (Server Component) for all `og:*`, `twitter:*`, title, and description tags — these render server-side and are visible to crawlers.
- Provide `metadataBase` in root layout.
- Add `aria-label` to the canvas element describing the visual content for accessibility and as a crawlable text signal.
- Set `robots.txt` and a `sitemap.xml` (Next.js 15+ `sitemap.ts` file convention).

**Phase to address:** Foundation / Next.js setup phase (metadata API), and any phase adding canvas-rendered text.

---

### Pitfall 13: Supabase Duplicate Form Submission (No Idempotency)

**What goes wrong:**
Users click the signup/waitlist submit button twice (network lag, excitement), and both requests complete successfully — the same email is inserted twice into the database. Downstream email tools process both records.

**Prevention:**
- Add a UNIQUE constraint on the email column: `ALTER TABLE signups ADD CONSTRAINT signups_email_key UNIQUE (email);`
- Handle the `23505` (unique_violation) Supabase error code gracefully in the UI ("You're already on the list!").
- Disable the submit button while the request is in-flight.

**Phase to address:** Backend / form phase.

---

### Pitfall 14: Missing Canvas Resize Handler on Viewport Change

**What goes wrong:**
The canvas is sized once on mount. Rotating an iPhone, resizing a browser window, or soft-keyboard appearing on mobile causes the canvas to be the wrong size — letterboxed, stretched, or blank.

**Prevention:**
- Use a `ResizeObserver` on the canvas container (not `window.resize` which is unreliable on mobile).
- Reinitialize canvas dimensions and re-run the coordinate setup on resize.
- Debounce the resize handler at ~100ms to avoid excessive redraws during live resize.

**Phase to address:** Canvas setup phase.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Hardcoded particle count (no adaptive quality) | Simpler code | Broken mobile experience, negative reviews | Never — add device tier check from the start |
| `useState` for animation data | Familiar API | Frame drops, forced re-renders at 60Hz | Never — use `useRef` always |
| `"use client"` on page root | Avoids RSC complexity | Full JS bundle shipped, no SSR metadata | Never — isolate to leaf canvas component |
| No RLS on Supabase tables | Faster prototyping | PII data leak, all emails public | Never for production/staging with real emails |
| Copy-inverted dark theme (pure black) | Fast implementation | Eye strain, wrong aesthetic, accessibility failures | Only in throwaway prototypes |
| Single fixed font-family line (no unicode-range) | Simpler CSS | Japanese font overrides Latin glyphs | Acceptable in MVP if visually verified |
| No `prefers-reduced-motion` check | Less code | WCAG violation, user complaint risk | Never after first public deployment |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Supabase + Next.js | Exposing `service_role` key in `NEXT_PUBLIC_` env var | Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` client-side; service_role is server-only |
| Supabase + form | Testing RLS from SQL Editor and thinking it works | Test from the browser with the client SDK — SQL Editor bypasses RLS |
| Supabase + form | No UNIQUE constraint on email field | Add DB-level unique constraint + handle `23505` error in UI |
| Motion + Next.js | Using Motion components in Server Components | Motion components are client-only; wrap in `"use client"` leaf components |
| Motion + AnimatePresence | Fragment (`<>`) wrapping animated children | Use arrays with `key` props or real DOM wrappers |
| Canvas + React | Creating new canvas context on every render | Get context once in `useEffect` and store in a ref |
| Noto Sans JP / CJK fonts | Loading 15MB+ full font file | Use Google Fonts subsetting (`&text=...` parameter) or subset via `glyphhanger` for critical characters |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Particle count not adaptive | 60fps desktop, 4fps mobile | Device-tier detection at startup, adaptive count | First mobile user |
| Canvas `drawImage` every frame from large source | CPU spikes, compositing cost | Pre-render static layers to offscreen canvas | 200+ particles |
| Animating non-transform CSS properties via Motion | Layout thrash, jank | Only animate `transform` / `opacity` | Any scroll-triggered animation |
| `window.scroll` listener for parallax | Jank on mid-range phones | Use IntersectionObserver or CSS scroll-driven animations | Always; degrades proportionally |
| Full-weight Noto Sans JP (all weights) | 4-8 second FOUT on mobile | Load only `weight=400` and one other; use `font-display: swap` | First page load on mobile data |
| WebGL context not disposed on unmount | Context limit exhausted after dev HMR cycles | `renderer.dispose()` in useEffect cleanup | After ~10-16 hot reloads in dev |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| RLS disabled on `signups` table | All submitted emails readable via public API | Enable RLS + INSERT-only anon policy immediately on table creation |
| `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` in env | Full database access bypassing all RLS | Service role key is server-only, never prefix with `NEXT_PUBLIC_` |
| No rate limiting on form endpoint | Spam/bot submissions filling database | Add Supabase Edge Function rate limiter or use Vercel WAF; honeypot field |
| No CAPTCHA/honeypot on waitlist form | Bot signups inflate list, waste email credits | Add a hidden honeypot field (CSS-hidden, JS-validated); reject if filled |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| No loading state while canvas initializes | Flash of white/unstyled canvas, jarring on mobile | Show static dark background with CSS stars while canvas loads |
| Animation plays during form submission feedback | User confused whether form submitted | Reduce or pause animation on form interaction states |
| `prefers-reduced-motion` ignored | Vestibular disorder users experience nausea; WCAG violation | Use `useReducedMotion()` from Motion; show static star image fallback |
| No Japanese fallback for system fonts | CJK text renders in mismatched system font before web font loads | `font-display: swap` + styled system font fallback: `'Hiragino Sans', 'Yu Gothic', sans-serif` |
| Form success state unclear | User resubmits or doesn't know if it worked | Show persistent success message; disable form; change button state |
| Canvas animation continues after tab hidden | Battery drain, CPU usage on background tab | Use `document.addEventListener('visibilitychange')` to pause RAF when tab not visible |

---

## "Looks Done But Isn't" Checklist

- [ ] **Canvas accessibility:** `role="img"` and `aria-label` present on canvas element — verify with a screen reader or accessibility audit.
- [ ] **Mobile frame rate:** Tested on a real device (not DevTools), not just desktop. Target ≥ 30fps on mid-range Android.
- [ ] **RLS policies:** Verified from browser console, not SQL Editor. `supabase.from('signups').select('*')` should return empty or an error for anon users.
- [ ] **Japanese font order:** Latin font listed before CJK font in every `font-family` declaration.
- [ ] **`prefers-reduced-motion`:** Toggle OS setting and confirm animation stops or reduces.
- [ ] **WebGL cleanup:** Hot-reload 20 times in development and check no context-loss warnings appear.
- [ ] **Form duplicate prevention:** Submit the same email twice — should get a friendly "already registered" message.
- [ ] **Canvas resize:** Rotate device (or resize desktop window) — canvas should adapt without going blank.
- [ ] **Metadata:** `curl -A Googlebot https://your-domain.com` returns full title, description, og:image in HTML — canvas content NOT required for meaningful copy.
- [ ] **Tab visibility:** Switch to another tab for 30 seconds; CPU usage should drop to near zero.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| React state in animation loop | MEDIUM | Refactor animation to refs; likely 1-2 days if caught early |
| Mobile performance broken | MEDIUM | Add device tier detection + adaptive particle count; regression test on device |
| `"use client"` on page root | LOW-MEDIUM | Extract canvas to leaf component; move metadata to server page |
| RLS data leak (emails exposed) | HIGH | Enable RLS immediately, rotate Supabase project URL if scraping suspected, notify affected users |
| WebGL context exhaustion | LOW | Add dispose() calls to useEffect cleanup |
| Japanese font override | LOW | Reorder font-family declarations; add unicode-range |
| Duplicate signups in DB | LOW | Add UNIQUE constraint (no data loss); handle duplicates in UI |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| React state driving animation loop | Canvas/animation foundation | Profile with React DevTools — zero renders during animation loop |
| Mobile particle count mismatch | Canvas/animation foundation | Run on real mid-range Android; confirm ≥ 30fps |
| `"use client"` boundary too high | Next.js architecture setup | `next build` shows page as Server Component in output |
| WebGL context exhaustion | Canvas/animation foundation | 20 HMR cycles without context-loss console warnings |
| Japanese font order breakage | Design system / typography | Visual QA on Japanese copy; check font inspector in DevTools |
| Supabase RLS disabled | Backend / form phase | Browser console: anon SELECT returns empty/error |
| Scroll-triggered jank | Scroll animation phase | Chrome Performance tab: no scroll listener, no layout reflow |
| Retina canvas blur | Canvas/animation foundation | View site on MacBook Retina — art is crisp |
| Motion AnimatePresence fragment bug | UI animation phase | Exit animations play correctly during component unmount |
| `prefers-reduced-motion` ignored | Accessibility hardening | Toggle OS setting — animation pauses or stops |
| Dark theme eye strain | Design system / color | Visual review with design; contrast ratio tool check |
| Canvas content invisible to SEO | Next.js architecture setup | View page source — all text content in HTML, not canvas |
| Form duplicates | Backend / form phase | Submit same email twice — gets friendly rejection, not two DB rows |
| Canvas resize failure | Canvas/animation foundation | Rotate device/resize window — canvas redraws correctly |

---

## Sources

- [Optimizing canvas — MDN Web Docs](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- [Performance Pitfalls in React 19 — fsjs.dev](https://fsjs.dev/performance-pitfalls-react-19/)
- [Animation with Canvas and requestAnimationFrame in React — DEV Community](https://dev.to/ptifur/animation-with-canvas-and-requestanimationframe-in-react-5ccj)
- [How We Boosted React Website Performance with Heavy Animations — Sigma Software / Medium](https://medium.com/@ssd_design/how-to-improve-performance-on-a-react-website-with-heavy-design-and-animation-ae7d655da349)
- [Particle System Performance Difference Desktop vs Mobile — PlayCanvas Forum](https://forum.playcanvas.com/t/particle-system-performance-difference-on-desktop-vs-mobile/23626)
- [Efficient particle system in JavaScript (WebGL) — WebGL Fundamentals](https://webglfundamentals.org/webgl/lessons/webgl-qna-efficient-particle-system-in-javascript---webgl-.html)
- [Row Level Security — Supabase Docs](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Why Your Supabase App Might Be Leaking User Data — DEV Community](https://dev.to/gifteddev/why-your-supabase-app-might-be-leaking-user-data-and-how-to-fix-it-with-rls-2fbf)
- [API Key Exposure in Supabase — VibeAppScanner](https://vibeappscanner.com/vulnerability-in/api-key-exposure-supabase-apps)
- [Understanding API keys — Supabase Docs](https://supabase.com/docs/guides/api/api-keys)
- [Best Japanese CSS font-family in 2025 — Bloomstreet Japan](https://www.bloomstreetjapan.com/best-japanese-font-setting-for-websites/)
- [Seven rules for perfect Japanese typography — AQ Works](https://www.aqworks.com/blog/perfect-japanese-typography)
- [CJK Typesetting Rules — Google Fonts Knowledge](https://fonts.google.com/knowledge/type_in_china_japan_and_korea/cjk_typesetting_rules)
- [Scroll animations: Techniques and considerations for 2025 — MROY Club](https://mroy.club/articles/scroll-animations-techniques-and-considerations-for-2025)
- [Design accessible animation and movement — Pope Tech](https://blog.pope.tech/2025/12/08/design-accessible-animation-and-movement/)
- [prefers-reduced-motion: Taking a no-motion-first approach — Tatiana Mac](https://www.tatianamac.com/posts/prefers-reduced-motion)
- [Inclusive Dark Mode — Smashing Magazine](https://www.smashingmagazine.com/2025/04/inclusive-dark-mode-designing-accessible-dark-themes/)
- [Server and Client Components — Next.js Docs](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [6 React Server Component performance mistakes — LogRocket](https://blog.logrocket.com/react-server-components-performance-mistakes)
- [WebGL context loss — Three.js Forum](https://discourse.threejs.org/t/how-to-fix-three-webglrenderer-context-lost/66395)
- [Motion for React: Get started](https://motion.dev/docs/react)
- [Why Framer Motion Exit Animations Fail — Medium](https://medium.com/javascript-decoded-in-plain-english/understanding-animatepresence-in-framer-motion-attributes-usage-and-a-common-bug-914538b9f1d3)
- [Canvas accessibility — HTML canvas accessibility demos](https://pauljadam.com/demos/canvas.html)
- [Next.js SEO Best Practices 2025 — DEV Community](https://dev.to/seyedahmaddv/best-practices-for-seo-optimization-in-nextjs-applications-iad)

---
*Pitfalls research for: Generative art / single-page showcase website (Milky Way / Amanogawa theme)*
*Researched: 2026-04-06*
