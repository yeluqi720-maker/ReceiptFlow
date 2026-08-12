# ReceiptFlow Codex Instructions

## Project Context

ReceiptFlow is a no-login, email-gated receipt-to-spreadsheet web tool for the US market.

Current state:
- Next.js App Router prototype exists.
- Current route `/` is a Tax Desk visual prototype.
- Selected V1 visual baseline: Demo 2 / Tax Desk.
- Current UI is local-state only.
- Real OCR, exports, Supabase, Google OAuth, and storage are not implemented yet.

## Required Reading Before Work

Before making code changes, read:

1. `CTO_TECHNICAL_REVIEW.md`
2. `IMPLEMENTATION_TASKS.md`
3. `TECH_SPEC.md`
4. The specific spec for the task:
   - API work: `API_CONTRACT.md`
   - Database work: `DATA_MODEL.md`
   - OCR work: `OCR_SPEC.md`
   - Export work: `EXPORT_SPEC.md`
   - UX/state work: `UX_FLOW_SPEC.md`
   - SEO work: `SEO_CONTENT_PLAN.md`
   - Privacy/security work: `PRIVACY_SECURITY_SPEC.md`
   - Deployment/env work: `ENV_SETUP.md`
   - QA work: `TEST_PLAN.md`

If the task touches UI fidelity, also read:
- `design-qa.md`
- `design-demos/UI_DESIGN_DIRECTIONS.md`

## Implementation Order

Follow `IMPLEMENTATION_TASKS.md` unless the user explicitly redirects.

Default next phase:
- Phase 1: Componentize Current Prototype.

Do not skip directly to real OCR, Supabase, or Google OAuth before the required earlier phases are stable unless the user explicitly asks.

## Autonomy For Setup Work

When a task requires setup, Codex should complete as much of it as possible directly.

Codex should do without asking first:
- Install required npm dependencies.
- Add or update local configuration files.
- Add `.env.example` or update environment documentation.
- Create API route scaffolding.
- Create Supabase SQL files or migration-ready schema files.
- Add SDK client helpers.
- Add provider abstraction files.
- Add QA scripts.
- Update package scripts.
- Wire third-party SDK code when credentials are already available in environment variables.

Codex should stop and clearly report a user action only when the step cannot be completed from the local workspace, such as:
- Creating or revealing real API keys.
- Logging into a third-party dashboard.
- Approving Google OAuth consent screen in Google Cloud Console.
- Creating a Supabase project in the user's account.
- Setting production environment variables inside Vercel when no CLI/session is available.

When a user action is required, Codex must still prepare all local code, docs, env templates, and verification steps.

## Architecture Constraints

- Keep V1 no-login.
- Keep receipt files temporary.
- Do not add a `users` table in V1.
- Do not add saved receipt history in V1.
- Keep sensitive operations server-side.
- Do not expose OpenAI, Supabase service-role, storage write, or Google access tokens to the browser.
- Do not pass reviewed receipt rows through Google OAuth URL query strings.
- Use short-lived `export_sessions` for Google Sheets OAuth.
- Use Supabase as the default persistence boundary.
- Public launch is blocked until Supabase-backed rate limiting and temporary cleanup exist.

## Current Prototype Constraints

`app/page.tsx` currently uses:
- display totals such as `$142.88`
- title-case statuses like `Ready` and `Needs review`
- local-only sample rows

Canonical production model uses:
- numeric `total` and `tax`
- lower-snake-case statuses: `processing`, `ready`, `needs_review`, `failed`

When componentizing, preserve current visual output first. Migrate canonical data modeling when the relevant phase calls for it.

## Design Constraints

- Current V1 visual baseline is Demo 2 / Tax Desk.
- Do not redesign the page during engineering phases unless the user asks.
- Keep upload above the fold.
- Preserve warm paper background, rust primary action, wheat table header, and tan borders.
- Use `lucide-react` for icons already in the project.
- Avoid adding decorative UI that distracts from upload, review, and export.

## Testing Requirements

Before handoff after code changes:

```bash
pnpm build
```

Also run or update relevant QA scripts when touching UI behavior:
- `qa/interaction-check.js`
- `qa/capture-implementation.js`

If visual output changes materially, update:
- `design-qa.md`
- `qa/implementation-demo2.png`
- `qa/comparison-demo2.png`

## Documentation Requirements

When changing architecture, API behavior, data model, export behavior, OCR behavior, privacy behavior, or launch requirements, update the matching Markdown spec in the same turn.

Do not leave docs behind implementation.

## Do Not Do In V1

- Do not add login.
- Do not add Stripe checkout.
- Do not add account settings.
- Do not add saved history.
- Do not add QuickBooks/Xero integrations.
- Do not add employee approval workflows.
- Do not store raw OCR text long term.
- Do not log receipt contents.
