---
phase: 1
slug: foundation-design-system
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-06
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Next.js build + ESLint (no unit test framework in Phase 1) |
| **Config file** | `eslint.config.mjs`, `tsconfig.json` |
| **Quick run command** | `npm run lint` |
| **Full suite command** | `npm run build && npm run lint` |
| **Estimated runtime** | ~15 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm run lint`
- **After every plan wave:** Run `npm run build && npm run lint`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01-01 | 01 | 1 | FOUN-01 | — | N/A | build | `npm run build` | ❌ W0 | ⬜ pending |
| 01-02-01 | 02 | 1 | FOUN-02, FOUN-03 | — | N/A | visual | DevTools CSS property check | ❌ W0 | ⬜ pending |
| 01-02-02 | 02 | 1 | FOUN-06 | — | N/A | visual | Browser renders 天の川 in Shippori Mincho | ❌ W0 | ⬜ pending |
| 01-03-01 | 03 | 1 | FOUN-04 | — | N/A | determinism | `seededRandom(42)` same server/client | ❌ W0 | ⬜ pending |
| 01-03-02 | 03 | 1 | FOUN-05 | — | N/A | responsive | Resize browser at breakpoints | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `package.json` — all dependencies installed, `npm run build` succeeds
- [ ] `eslint.config.mjs` — lint passes with zero errors

---

## Acceptance Criteria Cross-Reference

All verification criteria trace back to ROADMAP Phase 1 Success Criteria:
1. App runs locally / deploys → build check
2. CSS custom properties resolve → DevTools inspection
3. Shippori Mincho + Inter render correctly → visual verification
4. Seeded PRNG deterministic → console comparison
5. Mobile-first layout reflows → responsive resize test
