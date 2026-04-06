# Phase 6: Language System - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Visitors can browse and select from 50+ languages; the chosen language persists across page loads and propagates to all language-aware components. Delivers: LANG-01 (picker), LANG-02 (translation data), LANG-03 (localStorage), LANG-04 (CustomEvent sync), LANG-05 (localized UI), LANG-06 (RTL).

</domain>

<decisions>
## Implementation Decisions

### Language Picker UI
- Trigger: bottom-right of definition section, half-clipped (same subtle pattern as horsecock)
- Dropdown: dark floating panel with search input, flags, names, native names
- 50+ languages including Japanese, major world languages, and some uncommon ones
- English default — romaji title bridges the gap; Japanese available via picker

### Translation Data & Cross-Component Sync
- Data format: static TypeScript arrays (data/translations.ts) — same as horsecock
- Translated per language: definition text + origin text + UI strings (signup placeholder, button, thank-you, marquee)
- Sync: CustomEvent("lang-change") on window — no React Context needed
- RTL: dir attribute on text containers + CSS logical properties where possible

### Claude's Discretion
- Exact language list (which 50+ to include)
- Translation text content for each language (definition + origin + UI strings)
- Search/filter implementation details
- Mobile picker behavior (same panel or adjusted)

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/data/translations.ts — full translation data structure
- Reference: ../project_horsecock/src/data/ui-translations.ts — UI string localization
- Reference: ../project_horsecock/src/components/Definition.tsx — language picker implementation

### Established Patterns
- Translation type: { code, name, nativeName, flag, text, direction, origin }
- localStorage key pattern for persistence
- CustomEvent dispatch on language selection
- AnimatePresence mode="wait" for text transitions
- Searchable dropdown with outside-click dismiss

### Integration Points
- Language picker lives inside the Definition component
- CustomEvent listeners in: Definition, EmailSignup, Marquee components
- localStorage read on mount to restore saved language

</code_context>

<specifics>
## Specific Ideas

- The Japanese translation entry is especially meaningful since the word itself is Japanese — the Japanese definition text should be particularly well-crafted
- Copy the horsecock translation data structure but write new text content for each language
- UI translations need to cover: signup placeholder, signup button, thank-you message, follow-up text, stay-informed label, email error, marquee text

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
