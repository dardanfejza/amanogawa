---
phase: 07-email-signup-backend
plan: 02
subsystem: email-signup-backend
tags: [supabase, rls, env, backend, database, deferred]
dependency_graph:
  requires:
    - src/components/EmailSignup.tsx (Plan 07-01)
    - src/lib/supabase.ts
  provides:
    - .env.local (placeholder credentials — user must replace with real values)
    - Supabase SQL script (printed to terminal for user to run)
  affects:
    - End-to-end email signup flow (blocked until user completes Supabase setup)
tech_stack:
  added: []
  patterns:
    - RLS INSERT-only policy (anon role, no SELECT policy)
    - .env.local placeholder pattern for deferred credential setup
key_files:
  created:
    - .env.local (gitignored — placeholder values, not committed)
  modified: []
decisions:
  - Checkpoints skipped per user instruction — Supabase setup deferred to user
  - .env.local written with placeholder values so dev server can start without crashing
  - SQL script provided inline for user to run when ready
metrics:
  duration_minutes: 1
  completed_date: "2026-04-07"
  tasks_completed: 1
  files_changed: 1
---

# Phase 07 Plan 02: Supabase Backend Summary

**One-liner:** Placeholder .env.local written with dummy Supabase credentials and INSERT-only RLS SQL script documented — human Supabase setup steps deferred per user instruction.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Generate Supabase setup SQL and .env.local template | (none — .env.local is gitignored) | .env.local |
| 2 | User creates Supabase project and runs SQL | SKIPPED — deferred per user | — |
| 3 | End-to-end verification of insert and RLS | SKIPPED — deferred per user | — |

## What Was Built

### .env.local (gitignored, not committed)
- Created at project root with placeholder values:
  - `NEXT_PUBLIC_SUPABASE_URL=https://REPLACE_ME.supabase.co`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY=REPLACE_ME`
- File is covered by `.env*.local` rule in `.gitignore` — will never be committed
- Allows dev server to start without crashing on missing env vars (values are non-empty placeholders)

### Supabase SQL (for user to run in SQL Editor)

```sql
-- Step 1: Create the signups table
create table if not exists public.signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  lang text not null default 'en',
  created_at timestamptz not null default now(),
  constraint signups_email_unique unique (email)
);

-- Step 2: Enable Row Level Security
alter table public.signups enable row level security;

-- Step 3: INSERT-only policy for anonymous users (anon role)
create policy "anon_insert_only"
  on public.signups
  for insert
  to anon
  with check (true);

-- Step 4: Verify RLS is on (should return true)
select relrowsecurity from pg_class where relname = 'signups';

-- Step 5: Verify no SELECT policy exists (should return 0 rows for SELECT cmd)
select policyname, cmd from pg_policies where tablename = 'signups';
```

## User Steps Required (Before Live Signups Work)

1. Go to https://supabase.com/dashboard and create a NEW Supabase project.
2. Go to Project Settings > API and copy:
   - Project URL → replace `NEXT_PUBLIC_SUPABASE_URL` in `.env.local`
   - anon / public key → replace `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`
3. Go to SQL Editor and run the SQL above (all 5 steps in one execution).
4. Confirm Step 4 output shows `relrowsecurity = true`.
5. Confirm Step 5 output shows exactly one row: `anon_insert_only | INSERT`. No SELECT row.
6. Restart dev server after updating `.env.local`.

## Verification (Pending User Supabase Setup)

Once the user completes the steps above, verify:
- CHECK 1: Submit a valid email — success state appears, row appears in Supabase Table Editor.
- CHECK 2: Submit the same email again — "Already subscribed." message appears.
- CHECK 3: Submit "notanemail" — client-side error, no network request in DevTools.
- CHECK 4: From browser console, `sb.from("signups").select("*")` returns `data: null` or `data: []` — never actual rows.

## Deviations from Plan

**1. [Checkpoint skip] Human-action and human-verify checkpoints deferred**
- **Found during:** Tasks 2 and 3
- **Reason:** User explicitly instructed to skip Supabase human setup steps — will complete later
- **Impact:** SIGN-06 (RLS policy) is not yet verifiable; email submissions will fail until .env.local is updated with real credentials
- **Resolution:** User completes steps in "User Steps Required" section above

## Known Stubs

- `.env.local` contains placeholder values (`REPLACE_ME`) — the EmailSignup component will attempt Supabase inserts that fail until real credentials are provided. This is intentional and documented.

## Threat Flags

None — `.env.local` is gitignored (T-07-07 mitigation verified). No new unmodeled trust boundaries introduced.

## Self-Check: PASSED

- [x] `.env.local` exists at project root with both placeholder keys
- [x] `.env.local` is gitignored (`.env*.local` rule in `.gitignore`)
- [x] `.env.local` not tracked by git (confirmed via `git status`)
- [x] SQL script documented in this SUMMARY for user reference
- [x] Deviations (checkpoint skips) documented
- [x] Known stubs documented
