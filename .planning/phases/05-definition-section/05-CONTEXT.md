# Phase 5: Definition Section - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

The dictionary definition block renders the word, pronunciation, etymology, and poetic text with the full animated reveal sequence. Delivers: DEFN-01 (dictionary layout), DEFN-02 (letter reveal), DEFN-03 (poetic text), DEFN-04 (typewriter), DEFN-05 (etymology), DEFN-06 (language transitions).

</domain>

<decisions>
## Implementation Decisions

### Word Display & Typography
- Display: "a·ma·no·ga·wa" with interpuncts (dictionary syllable breaks)
- Kanji: yes, "天の川" as a subtle secondary line alongside romaji
- Pronunciation: IPA notation /ˌɑːmɑːnoːˈɡɑːwɑː/
- Part of speech: noun

### Definition Text & Etymology
- Tone: poetic and mythological — weave the Tanabata legend into a flowing definition (same style as horsecock's creature description)
- Length: ~150-200 words
- Etymology: Tanabata origin — Orihime (Vega), Hikoboshi (Altair), the celestial river separating them
- Title shimmer: silver shimmer effect (not gold — matches celestial palette)

### Typewriter & Animations
- Typewriter speed: ~18ms per character (same as horsecock)
- Fires on first view only, English only — language switches show text instantly
- Letter reveal: 50ms per character with spring stagger
- Language switch: AnimatePresence crossfade (exit y:-10 opacity:0, enter y:10 opacity:0)

### Claude's Discretion
- Exact definition text content (the poetic ~150-200 word description)
- Etymology line wording
- Font size hierarchy specifics
- Divider styling between header and definition body

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/Definition.tsx — full dictionary layout, letter reveal, AnimatePresence
- Reference: ../project_horsecock/src/components/Typewriter.tsx — character-by-character reveal component
- Text shimmer CSS class from horsecock globals.css (adapt gold→silver)

### Established Patterns
- Definition component structure: title → pronunciation + POS → divider → body → origin line
- Language state via CustomEvent("lang-change") on window + localStorage
- AnimatePresence mode="wait" for language transitions
- hasInteracted state to control typewriter vs instant display

### Integration Points
- Definition is a section within <main> in page.tsx
- Listens for lang-change events (Phase 6 will create the language picker)
- Uses Shippori Mincho for the title, Inter for secondary text

</code_context>

<specifics>
## Specific Ideas

- The definition should feel like reading a mythical entry — the same gravitas as the horsecock definition but tuned to celestial/Japanese themes
- Kanji "天の川" should be rendered in Shippori Mincho at a smaller size, positioned after the romaji title
- The etymology line about Tanabata should feel like discovering a secret — quieter, smaller, revealed with delay

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
