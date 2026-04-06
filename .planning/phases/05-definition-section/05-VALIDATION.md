---
phase: 5
slug: definition-section
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-06
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Build verification (Next.js + TypeScript) |
| **Config file** | tsconfig.json, next.config.ts |
| **Quick run command** | `npx tsc --noEmit` |
| **Full suite command** | `npm run build` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npx tsc --noEmit`
- **After every plan wave:** Run `npm run build`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | DEFN-04 | — | N/A | unit | `npx tsc --noEmit` | ✅ | ⬜ pending |
| 05-01-02 | 01 | 1 | DEFN-01, DEFN-02, DEFN-03, DEFN-05, DEFN-06 | — | N/A | build | `npm run build` | ✅ | ⬜ pending |
| 05-02-01 | 02 | 1 | DEFN-01 | — | N/A | grep | `grep "a·ma·no·ga·wa" src/components/Definition.tsx` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending / ✅ green / ❌ red / ⚠️ flaky*

---

## Wave 0 Requirements

- Existing infrastructure covers all phase requirements. No additional test framework needed.
- Build validation (`npm run build`) and TypeScript checking (`npx tsc --noEmit`) provide automated feedback.
- Component presence verified via grep for key strings.

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Letter-by-letter title animation | DEFN-02 | Visual timing requires browser | Load page, scroll to definition, verify letters appear one by one with spring effect, then shimmer |
| Typewriter effect first-view | DEFN-04 | Visual timing, IntersectionObserver | Fresh page load, scroll to definition, verify text types character by character at ~18ms |
| AnimatePresence crossfade | DEFN-06 | Visual transition requires browser | Change language via CustomEvent, verify smooth crossfade (not hard swap) |
| Silver shimmer on title | DEFN-02 | Visual CSS animation | After letter reveal, verify silver gradient shimmer (not gold) |

---

## Validation Sign-Off

- [x] All tasks have automated verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
