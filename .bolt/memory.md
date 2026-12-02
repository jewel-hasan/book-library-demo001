# Project memory

## Product intent & audience

- Library/book management application tracking books, members, and loans.
- Likely audience: small libraries, community book clubs, or individual catalogers needing lending tracking.

## Brand personality & voice

- Tone in support responses: clear, instructional, step-by-step; practical over conceptual.

## Visual design & UX direction

- Next.js App Router project; Server Components by default, `"use client"` added only where hooks are used.
- UI stack: Tailwind CSS, shadcn/ui components, Lucide React icons.
- Production-quality design expected — avoid generic/cookie-cutter layouts.
- Guard against hydration attribute mismatch warnings (e.g., `class`/`style` on server-rendered elements).

## Decisions, constraints & rationale

- Database backend: Supabase, connected via Bolt's Supabase integration (not manual env vars).
- Known tables: `books`, `members`, `loans`.
- App auto-reads Supabase connection details; switching Supabase projects requires no code changes.
- Bolt ↔ Supabase org link is one-time and cannot be changed later.
- Connecting a fresh Supabase project creates an empty database; existing data is not migrated automatically.
- Claiming an existing Bolt database moves it into the user's Supabase account with data intact — preferred when preserving data.
- Pro or Teams plan required to connect a user's own Supabase account.

## Open questions & assumptions

- Assuming three-table schema (books, members, loans); exact columns/relationships not yet confirmed.
- No migration/export script has been generated yet — may be needed if user chooses fresh-connect route over claiming.
- Unconfirmed whether RLS policies or auth are configured on the Supabase tables.