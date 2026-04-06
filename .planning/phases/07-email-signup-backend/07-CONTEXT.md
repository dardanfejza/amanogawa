# Phase 7: Email Signup & Backend - Context

**Gathered:** 2026-04-06
**Status:** Ready for planning

<domain>
## Phase Boundary

Visitors can submit their email address and receive appropriate feedback; the Supabase backend stores emails securely with RLS enforced before any real data is collected. Delivers: SIGN-01 (form + Supabase), SIGN-02 (duplicate handling), SIGN-03 (success/error states), SIGN-04 (magnetic button), SIGN-05 (input glow), SIGN-06 (RLS).

</domain>

<decisions>
## Implementation Decisions

### Signup Form & UX
- Layout: horizontal (input + button side by side on desktop, stacked on mobile)
- Label: "STAY INFORMED" in small tracking (same understated CTA as horsecock)
- Magnetic button: 0.3 multiplier at 120px radius (same as horsecock)
- Button pulse: silver pulse glow (replaces gold from horsecock)

### Supabase Backend
- Table name: "signups" (same as horsecock)
- Data stored: email + lang (current language code) + created_at
- RLS: INSERT-only for anon key, no SELECT (emails can't be read via client SDK)
- New Supabase project (separate from horsecock)

### Claude's Discretion
- Supabase client initialization pattern
- Exact error message wording
- Loading state UI
- Success animation

</decisions>

<code_context>
## Existing Code Insights

### Reusable Assets
- Reference: ../project_horsecock/src/components/EmailSignup.tsx — complete signup component
- Reference: ../project_horsecock/src/lib/supabase.ts — client initialization
- Magnetic button spring physics pattern (useSpring x/y)

### Established Patterns
- Client-side email regex validation before submit
- Supabase insert with error code 23505 check for duplicates
- Language-aware UI strings via getUiStrings(langCode)
- CustomEvent listener for lang-change

### Integration Points
- EmailSignup is a section in page.tsx after Definition
- Listens for lang-change CustomEvent from Phase 6
- Supabase client needs NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY env vars

</code_context>

<specifics>
## Specific Ideas

- Replace all gold references with silver in the signup component
- Button pulse animation: adapt from horsecock's pulse-gold keyframes → pulse-silver
- User will need to create a new Supabase project and provide env vars — the code should work with placeholder values until then

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope.

</deferred>
