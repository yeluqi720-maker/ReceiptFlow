# ReceiptFlow Codex Runbook

## Purpose

This runbook tells Codex how to continue building ReceiptFlow without re-deciding product, architecture, security, or design boundaries every time.

## Fast Start For A New Codex Task

1. Read `AGENTS.md`.
2. Read `CTO_TECHNICAL_REVIEW.md`.
3. Read the current phase in `IMPLEMENTATION_TASKS.md`.
4. Read the matching spec for the requested task.
5. Inspect current code before editing.
6. Make scoped changes.
7. Run verification.
8. Update docs if behavior or architecture changed.

## Setup Autonomy Rule

If a task needs environment setup, dependency installation, SDK setup, provider wiring, config files, migrations, or third-party integration code, Codex should do that work directly.

Do not stop at "you need to install/configure X" when Codex can:
- install the package
- add the config file
- create the route/helper
- add an `.env.example`
- update docs
- write SQL/migration files
- wire the SDK behind server-only boundaries
- run local verification

Only hand back user actions for things Codex cannot perform locally:
- real secret values
- account creation
- third-party dashboard approvals
- OAuth consent publishing
- production environment variable entry when no authenticated CLI/session exists

## Current Recommended Next Task

Use this prompt:

```text
Read AGENTS.md, CTO_TECHNICAL_REVIEW.md, TECH_SPEC.md, and IMPLEMENTATION_TASKS.md.
Execute Phase 1: Componentize Current Prototype.
Preserve the current visual output and interactions.
Do not add OCR, database, storage, or export backend yet.
Run pnpm build and update design QA only if visual output changes materially.
```

For more granular execution, use `CODEX_TASK_PROMPTS.md`. It breaks every implementation phase into smaller Codex-safe task prompts with scope, dependencies, acceptance criteria, and complete copy-ready instructions.

## Common Task Prompts

### Phase 1: Componentize Prototype

```text
Execute IMPLEMENTATION_TASKS.md Phase 1.
Split app/page.tsx into components under components/receipt-flow and shared types under types/receipt.ts.
Preserve current UI, copy, colors, interactions, and route behavior.
Run pnpm build.
```

### Phase 2: File Validation

```text
Execute IMPLEMENTATION_TASKS.md Phase 2.
Add file validation in lib/validation/files.ts.
Validate format, MIME type, file size, batch count, and empty files before OCR.
Do not add real OCR or storage yet.
Run pnpm build and update tests as needed.
```

### Phase 3: OCR Mock Provider

```text
Execute IMPLEMENTATION_TASKS.md Phase 3.
Create the OCR provider abstraction, mock provider, and /api/ocr/extract route.
Connect the upload flow to mock OCR results.
Keep OpenAI disabled.
Run pnpm build and interaction tests.
```

### Phase 4: OpenAI OCR

```text
Execute IMPLEMENTATION_TASKS.md Phase 4.
Read OCR_SPEC.md and API_CONTRACT.md first.
Implement OpenAI OCR through the provider abstraction only.
Keep API keys server-side.
Do not persist receipt contents long term.
Run pnpm build and add/update tests.
```

### Phase 6: CSV/XLSX Export

```text
Execute IMPLEMENTATION_TASKS.md Phase 6.
Read EXPORT_SPEC.md and API_CONTRACT.md first.
Implement server-side CSV and XLSX export after email gate.
Use canonical export column order.
Run pnpm build and verify generated files.
```

### Phase 8: Google Sheets Export

```text
Execute IMPLEMENTATION_TASKS.md Phase 8.
Read API_CONTRACT.md, DATA_MODEL.md, EXPORT_SPEC.md, ENV_SETUP.md, and PRIVACY_SECURITY_SPEC.md first.
Implement short-lived export_sessions before Google OAuth.
Do not expose Google access tokens to the browser.
Do not pass reviewed rows in URL query strings.
Run pnpm build and document any Google console setup needed.
```

## Verification Commands

Use:

```bash
pnpm build
```

For local preview:

```bash
pnpm dev
```

Current QA scripts:

```bash
node qa/interaction-check.js
node qa/capture-implementation.js
```

On this Windows workspace, if using the bundled Codex runtime directly, commands may need the bundled Node path. Prefer normal `pnpm` when available.

## Documentation Map

- `PRD.md`: product scope and V1 decisions.
- `CTO_TECHNICAL_REVIEW.md`: architecture review and launch blockers.
- `TECH_SPEC.md`: technical architecture and boundaries.
- `IMPLEMENTATION_TASKS.md`: phased implementation plan.
- `CODEX_TASK_PROMPTS.md`: granular copy-ready Codex task prompts.
- `API_CONTRACT.md`: API route contracts.
- `DATA_MODEL.md`: Supabase schema and retention.
- `OCR_SPEC.md`: OCR provider, prompt, schema, confidence rules.
- `EXPORT_SPEC.md`: CSV, XLSX, Google Sheets export rules.
- `UX_FLOW_SPEC.md`: user states and UI flow.
- `ENV_SETUP.md`: environment variables and setup.
- `TEST_PLAN.md`: test coverage plan.
- `SEO_CONTENT_PLAN.md`: SEO route and content plan.
- `PRIVACY_SECURITY_SPEC.md`: privacy and security constraints.
- `LAUNCH_CHECKLIST.md`: public launch checklist.
- `design-demos/UI_DESIGN_DIRECTIONS.md`: visual direction rationale.
- `design-qa.md`: current visual QA result.

## Completion Checklist For Codex Tasks

Before final response:

- Relevant docs were read.
- Work stayed within the requested phase/scope.
- No V1 non-goals were introduced.
- `pnpm build` passed, or failure is clearly reported.
- Tests or QA scripts were run when relevant.
- Matching docs were updated if behavior changed.
- Final answer includes changed files and verification.
