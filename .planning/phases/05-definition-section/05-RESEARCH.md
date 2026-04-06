# Phase 5: Definition Section - Research

**Researched:** 2026-04-06
**Status:** Complete

## Component Architecture

### Reference Implementation Analysis (project_horsecock)

**Definition.tsx** — 231 lines, single component containing:
- Dictionary header (word, pronunciation, part of speech)
- Letter-by-letter title reveal with `motion.span` per character (50ms stagger in horsecock)
- `.text-shimmer` CSS class toggled after reveal completes (1s timeout)
- AnimatePresence mode="wait" for language crossfade (exit y:-10, enter y:10, 400ms)
- Typewriter component for first-view English text
- Origin/etymology line with `border-t` separator
- Language picker inline (Phase 6 scope — stub with CustomEvent listener)
- `hasInteracted` state to switch from typewriter to static text
- `dir={displayDir}` on text elements for RTL support

**Typewriter.tsx** — 65 lines, standalone component:
- IntersectionObserver (threshold 0.2) triggers typing
- Invisible full-text `<p>` reserves height (prevents layout shift)
- Absolute-positioned visible `<p>` overlays with typewriter text
- Cursor: 2px wide, gold/60 opacity, animate-pulse, visible during typing
- Speed prop (default 20ms, horsecock uses 18ms)
- Prefix prop (renders before typed text, e.g., definition number "1")

### Key Adaptations for Amanogawa

| Aspect | Horsecock | Amanogawa |
|--------|-----------|-----------|
| Word | "horse-cock" | "a-ma-no-ga-wa" with interpuncts |
| Kanji/secondary | None | "天の川" subtitle line |
| Shimmer color | Gold gradient | Silver gradient (already in globals.css) |
| Pronunciation | /horskok/ | /amanogawa/ IPA |
| POS color | `text-gold/60` | `text-silver/60` |
| Cursor color | `bg-gold/60` | `bg-silver/60` |
| Definition tone | Creature/mythological | Celestial/Tanabata mythology |
| Definition number | "1" prefix | No number prefix (single meaning) |
| Font | Playfair Display | Shippori Mincho (handles both Latin + CJK) |

## Existing Codebase State

### Current page.tsx Structure
```
<main>
  <Hero />
  <divider />
  <RevealSection>
    <section> <!-- Definition placeholder --> </section>
  </RevealSection>
  <divider />
  <RevealSection> <!-- Signup placeholder --> </RevealSection>
  <RevealSection> <!-- Footer placeholder --> </RevealSection>
</main>
```

The Definition placeholder (lines 34-45 in page.tsx) will be replaced with the `<Definition />` component.

### Available CSS Utilities
- `.text-shimmer` — silver shimmer gradient animation (already in globals.css, lines 34-60)
- `.input-focus-glow` — silver glow animation
- Design tokens: `--foreground`, `--silver`, `--silver-light`, `--silver-dark`, `--text-secondary`
- Font variables: `--font-shippori` (display), `--font-inter` (body)

### RevealSection Component
Already wraps the definition placeholder with whileInView fade+blur reveal. The Definition component will be placed inside this wrapper, so it doesn't need its own entrance animation at the section level.

## Technical Decisions

### Letter Reveal Strategy
The horsecock pattern splits the word string into characters, renders each as a `motion.span` with staggered delay (i * 0.05s = 50ms), then after a timeout (1s) replaces the animated spans with a static string + `.text-shimmer` class.

For amanogawa, the word "a-ma-no-ga-wa" uses interpuncts (middle dots). The letter array should include interpuncts as non-animated separators or as animated characters. **Decision from CONTEXT.md:** 50ms stagger with spring, then silver shimmer. The interpuncts should animate like regular characters — they're part of the visual rhythm.

### Kanji Line
"天の川" renders as a secondary line below the romaji. Use Shippori Mincho (already loaded with CJK subset support via preload:false). Style: smaller size (text-xl or text-2xl vs title's text-4xl-6xl), `text-silver-dark` color, subtle opacity.

### Typewriter Integration
- IntersectionObserver triggers on scroll into view
- Speed: 18ms per character (from CONTEXT.md)
- First view only: `hasInteracted` state persists in component (no localStorage needed — refreshing page re-triggers is acceptable per horsecock pattern)
- English only: when language is not English, show text instantly
- Cursor: `bg-silver/60` (adapted from gold)

### Etymology Line
- Visual separator: `border-t border-white/5` (matches horsecock pattern)
- Content references Tanabata myth: Orihime (Vega) and Hikoboshi (Altair)
- Smaller text: `text-xs sm:text-sm` in `text-text-secondary/60`
- Delayed reveal: `whileInView` with 0.3s delay (matches horsecock)

### Language Event Integration
Phase 6 will implement the full language system. The Definition component should:
1. Listen for `CustomEvent("lang-change")` on window
2. Default to English
3. Store language in localStorage (`amanogawa-lang` key)
4. When language changes: skip typewriter, show translated text instantly
5. AnimatePresence crossfade: exit `{opacity: 0, y: -10}`, enter `{opacity: 0, y: 10}`, 400ms

**For Phase 5:** Only English is needed. The language listener and AnimatePresence structure should be in place but only English text will be available. Phase 6 will add the translations data file and language picker.

### Definition Text Content
~150-200 words, poetic, weaving the Tanabata legend. This is Claude's discretion per CONTEXT.md. The text should capture:
- The literal meaning: "river of heaven"
- The Tanabata mythology: Orihime (weaving princess/Vega) and Hikoboshi (cowherd/Altair)
- The visual phenomenon: the Milky Way as seen from Japan
- The emotional quality: longing, beauty, cosmic scale

## File Structure Plan

### New Files
1. `src/components/Definition.tsx` — Main definition component
2. `src/components/Typewriter.tsx` — Reusable typewriter effect component

### Modified Files
1. `src/app/page.tsx` — Replace definition placeholder with `<Definition />`
2. `src/app/globals.css` — Add any additional utility classes (text-glow, hover-underline-wipe if needed)

## Validation Architecture

### Acceptance Criteria Mapping
| Requirement | Validation Method |
|-------------|-------------------|
| DEFN-01 | Grep for "a-ma-no-ga-wa" in Definition.tsx, check IPA notation, "noun" text |
| DEFN-02 | Grep for motion.span letter-by-letter pattern, text-shimmer class usage |
| DEFN-03 | Grep for poetic text containing Tanabata/river-of-heaven references |
| DEFN-04 | Grep for Typewriter component import, speed={18}, hasInteracted state |
| DEFN-05 | Grep for Orihime, Vega, Hikoboshi, Altair in etymology line |
| DEFN-06 | Grep for AnimatePresence, mode="wait", lang-change event listener |

### Build Validation
- `npm run build` must pass with no errors
- `npx tsc --noEmit` must pass
- No hydration warnings (all text is deterministic, no random values)

## Sources

- project_horsecock/src/components/Definition.tsx — Full reference implementation (HIGH confidence)
- project_horsecock/src/components/Typewriter.tsx — Typewriter effect reference (HIGH confidence)
- project_amanogawa/src/app/globals.css — Silver shimmer already implemented (HIGH confidence)
- project_amanogawa/src/app/page.tsx — Current placeholder structure (HIGH confidence)
- project_amanogawa/src/components/RevealSection.tsx — Viewport reveal wrapper (HIGH confidence)
- 05-CONTEXT.md — User decisions for this phase (locked decisions)

## RESEARCH COMPLETE
