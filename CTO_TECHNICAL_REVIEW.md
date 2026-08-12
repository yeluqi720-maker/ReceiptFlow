# ReceiptFlow CTO Technical Review

## Review Scope

Reviewed:
- Product requirements
- Technical specifications
- API contracts
- Data model
- OCR strategy
- Export strategy
- Privacy/security specs
- SEO plan
- Test plan
- Launch checklist
- Current Next.js prototype code

Review date:
- 2026-07-28

## CTO Summary

ReceiptFlow is technically feasible as a no-login, email-gated OCR-to-spreadsheet tool. The current implementation is a strong UI prototype, not yet a production OCR/export system.

The biggest technical risks are:
- OCR cost and accuracy.
- Temporary handling of financial documents.
- Google OAuth complexity without user accounts.
- Keeping no-login simplicity while still preventing abuse.

The document set is now aligned around these architecture decisions:
- Demo 2 / Tax Desk is the current V1 visual baseline.
- Supabase is the default persistence boundary.
- All sensitive operations stay server-side.
- Google Sheets export uses short-lived server-side export sessions.
- Public launch is blocked until rate limiting and temporary cleanup exist.

## Key Revisions Made

### 1. Visual Baseline

Problem:
- Design direction document still recommended Demo 1 as the V1 base, while the user selected and implemented Demo 2.

Revision:
- Demo 2 is now documented as the current V1 visual baseline.
- Demo 1 is repositioned as a future A/B test candidate.

### 2. Google Sheets OAuth Architecture

Problem:
- Previous API contract implied Google Sheets export could pass reviewed rows directly or expose access-token-like behavior.

Revision:
- Added `POST /api/export/session`.
- Added `export_sessions` table.
- Google OAuth now references a short-lived server-side export session.
- Google access tokens must remain server-side.

### 3. Data Model Completeness

Problem:
- Data model did not support OAuth export payloads or rate limits.

Revision:
- Added `export_sessions`.
- Added `rate_limits`.
- Added retention rules for export sessions.

### 4. Storage Decision

Problem:
- Storage was described as an equal choice between Supabase Storage and Vercel Blob.

Revision:
- Supabase Storage is now the default V1 choice.
- Vercel Blob is only a fallback if Supabase Storage creates deployment friction.

### 5. Type Consistency

Problem:
- Prototype uses display strings for totals and title-case statuses, while backend/export specs need numeric values and canonical status enums.

Revision:
- Canonical model now requires numeric `total`/`tax` and lower-snake-case statuses.
- Current prototype divergence is explicitly documented as a Phase 1/Phase 5 migration item.

### 6. Dependency Accuracy

Problem:
- PRD referenced shadcn/ui, but current code does not use it.

Revision:
- PRD now states current UI uses React + Tailwind CSS.
- shadcn is optional only if reusable primitives materially help.

## Launch Blockers

The project should not be publicly launched until these are complete:
- Real file validation.
- OCR provider abstraction.
- Supabase-backed rate limiting.
- Temporary file cleanup.
- Email lead persistence.
- CSV/XLSX real export.
- Google Sheets export session security.
- Privacy copy verified against real retention behavior.

## Recommended Next Engineering Move

Execute `IMPLEMENTATION_TASKS.md` Phase 1 first:
- Componentize the current prototype.
- Move shared types into `types/receipt.ts`.
- Preserve visual output.

Reason:
- The current `app/page.tsx` is too large for safe backend integration.
- Componentization creates clean boundaries for upload, review table, export bar, and email gate.

## CTO Verdict

Proceed.

The product scope is tight enough for an MVP, and the revised documentation now gives Codex enough architectural guardrails to execute the next phases without repeatedly re-deciding storage, OAuth, OCR, or privacy boundaries.

