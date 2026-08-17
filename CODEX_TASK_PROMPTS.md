# ReceiptFlow Codex Task Prompts

## Purpose

This document breaks `IMPLEMENTATION_TASKS.md` into small, Codex-executable tasks.

Each task includes:
- task id
- goal
- dependencies
- files likely touched
- completion criteria
- a complete copy-ready Codex prompt

Use tasks in order unless the user explicitly redirects.

## Global Rules For Every Task

Every Codex task must follow:
- Read `AGENTS.md` first.
- Preserve V1 no-login scope.
- Preserve Demo 2 / Tax Desk visual baseline unless the task is explicitly design-related.
- Do not add saved receipt history.
- Do not expose OpenAI, Supabase service-role, storage write, or Google access tokens to the browser.
- Run `pnpm build` before handoff unless the task is documentation-only.
- Update matching docs if behavior, API, data model, privacy, export, OCR, or launch requirements change.
- If setup is required, do it directly when possible: install dependencies, add config files, add env templates, create SQL/migration files, wire SDK helpers, and update docs.
- Only return a user action for real secrets, third-party account creation, dashboard approvals, OAuth consent publishing, or production env-var entry that cannot be completed locally.
- If a task needs a third-party integration, Codex should still implement the local code path, SDK wrappers, env validation, `.env.example` entries, safe missing-config behavior, and docs. Do not stop merely because real credentials are absent.
- If package installation is required, install the package and update `package.json`/lockfile. If registry/network failure blocks installation, document the exact package and command.
- If a task requires database tables, create migration-ready SQL under `supabase/migrations/` or another clearly named local SQL file, in addition to updating `DATA_MODEL.md`.
- Each final task response should state: docs read, files changed, setup performed, verification run, and any remaining user-only actions.

## Execution Order

Recommended order:

1. T01-T03: Componentize current prototype.
2. T04-T06: File validation and upload states.
3. T07-T09: OCR mock provider.
4. T10-T12: OpenAI OCR provider.
5. T13-T16: Review table completion.
6. T17-T19: CSV/XLSX export.
7. T20-T22: Email gate and Supabase leads.
8. T23-T26: Google Sheets export.
9. T27-T28: Temporary storage and cleanup.
10. T29-T31: SEO pages.
11. T32-T33: Analytics and rate limits.
12. T34-T36: Launch QA.

---

## T01: Extract Shared Types And Constants

Goal:
- Move shared local prototype types/constants out of `app/page.tsx` without changing behavior.

Depends on:
- Current baseline.

Likely files:
- `types/receipt.ts`
- `lib/receipt-flow/constants.ts`
- `app/page.tsx`

Completion criteria:
- Shared `ExportFormat`, prototype receipt row type, category list, and sample rows are moved out of `app/page.tsx`.
- UI behavior and visuals do not change.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- CTO_TECHNICAL_REVIEW.md
- TECH_SPEC.md
- IMPLEMENTATION_TASKS.md
- app/page.tsx

Execute only task T01 from CODEX_TASK_PROMPTS.md: extract shared types and constants from the current prototype.

Scope:
- Create shared type and constants files such as types/receipt.ts and lib/receipt-flow/constants.ts if appropriate.
- Move ExportFormat, the current prototype receipt row type, sampleRows, and categories out of app/page.tsx.
- Keep the current prototype data model exactly as needed for the UI for now, including display totals like "$142.88" and title-case statuses if that is what the current UI uses.
- Do not migrate to production numeric totals in this task.
- Do not add OCR, API routes, Supabase, storage, export backend, analytics, or routing changes.
- Do not redesign the UI.

Acceptance:
- app/page.tsx imports the extracted types/constants.
- The page looks and behaves the same.
- Upload demo rows, sample data, row editing, export format switching, and email modal still work.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T02: Extract UI Components

Goal:
- Split `app/page.tsx` into focused UI components while preserving current output.

Depends on:
- T01.

Likely files:
- `components/receipt-flow/UploadPanel.tsx`
- `components/receipt-flow/ReceiptReviewTable.tsx`
- `components/receipt-flow/ReceiptPreview.tsx`
- `components/receipt-flow/ExportBar.tsx`
- `components/receipt-flow/EmailGateModal.tsx`
- `components/receipt-flow/TrustStrip.tsx`
- `app/page.tsx`

Completion criteria:
- `app/page.tsx` becomes a composition layer.
- All existing interactions still work.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- CTO_TECHNICAL_REVIEW.md
- TECH_SPEC.md
- IMPLEMENTATION_TASKS.md
- UX_FLOW_SPEC.md
- design-qa.md
- design-demos/UI_DESIGN_DIRECTIONS.md
- app/page.tsx

Execute only task T02 from CODEX_TASK_PROMPTS.md: extract the current UI into components.

Scope:
- Create components under components/receipt-flow:
  - UploadPanel.tsx
  - ReceiptReviewTable.tsx
  - ReceiptPreview.tsx
  - ExportBar.tsx
  - EmailGateModal.tsx
  - TrustStrip.tsx
- app/page.tsx should remain the state owner for now unless a small local hook is clearly cleaner.
- Preserve the current Demo 2 / Tax Desk visual output, copy, colors, spacing, icons, and interactions.
- Keep current local-state behavior.
- Do not add OCR, API routes, Supabase, storage, export backend, analytics, or SEO routes.
- Do not migrate prototype display strings to production numeric values in this task.

Acceptance:
- app/page.tsx is substantially smaller and composes the new components.
- Upload button, View output, inline edits, category select, format switcher, email modal, invalid email handling, and valid email handling still work.
- No visual redesign is introduced.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If visual output changed materially, update design QA screenshots and design-qa.md; otherwise state that no visual QA update was needed.
- Summarize changed files and verification.
```

---

## T03: Add Component-Level Interaction QA Script

Goal:
- Strengthen scripted QA after componentization.

Depends on:
- T02.

Likely files:
- `qa/interaction-check.js`
- optionally `TEST_PLAN.md`

Completion criteria:
- QA script covers upload sample flow, format switching, email modal, invalid email, and valid email.
- `pnpm build` passes.
- QA script runs if local server is available, or instructions are documented.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TEST_PLAN.md
- CODEX_RUNBOOK.md
- qa/interaction-check.js
- app/page.tsx

Execute only task T03 from CODEX_TASK_PROMPTS.md: improve the component-level interaction QA script after componentization.

Scope:
- Update qa/interaction-check.js so it validates the current core prototype interactions:
  - page loads
  - View output reloads sample data
  - export format can switch to Excel and Sheets
  - email modal opens
  - invalid email is rejected or leaves a visible warning
  - valid email unlocks the export flow
- Keep the script simple and deterministic.
- Do not add a testing framework unless absolutely necessary.
- Do not change product UI unless needed for stable selectors or accessibility names.
- If you add or change accessible labels, preserve visual output.

Acceptance:
- pnpm build passes.
- qa/interaction-check.js is updated and can be run against a local dev server.
- TEST_PLAN.md is updated only if the QA command or coverage changes.

Before final response:
- Run pnpm build.
- Run the interaction check if a local server is already running or start one if practical.
- Report any script limitations clearly.
```

---

## T04: Add File Validation Utilities

Goal:
- Implement reusable validation for accepted formats, file size, batch count, and empty files.

Depends on:
- T02.

Likely files:
- `lib/validation/files.ts`
- `types/receipt.ts`
- `TEST_PLAN.md`

Completion criteria:
- Validation utility returns structured accepted/rejected results.
- No UI integration yet unless trivial.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TECH_SPEC.md
- IMPLEMENTATION_TASKS.md
- UX_FLOW_SPEC.md
- TEST_PLAN.md

Execute only task T04 from CODEX_TASK_PROMPTS.md: add reusable file validation utilities.

Scope:
- Create lib/validation/files.ts.
- Implement validation for:
  - accepted extensions: .jpg, .jpeg, .png, .webp, .pdf
  - MIME type where available
  - max 10 files per batch
  - max 10 MB per file
  - empty files
- Return structured results that the UI can use, including accepted files and rejected files with user-facing error codes/messages.
- Add or update shared types if helpful.
- Do not call OCR.
- Do not upload files to storage.
- Do not add Supabase.
- Do not change the UI yet unless needed for type integration.

Acceptance:
- Validation utility is typed.
- Error codes align with API_CONTRACT.md where applicable: unsupported_file_type, file_too_large, too_many_files.
- pnpm build passes.
- TEST_PLAN.md is updated if validation cases or commands change.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T05: Wire File Validation Into Upload Panel

Goal:
- Use validation utility in the UI and show upload errors without OCR.

Depends on:
- T04.

Likely files:
- `components/receipt-flow/UploadPanel.tsx`
- `app/page.tsx`
- `types/receipt.ts`
- `UX_FLOW_SPEC.md`

Completion criteria:
- Invalid files show clear errors.
- Valid files still create local review rows.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- TECH_SPEC.md
- TEST_PLAN.md
- lib/validation/files.ts
- components/receipt-flow/UploadPanel.tsx
- app/page.tsx

Execute only task T05 from CODEX_TASK_PROMPTS.md: wire file validation into the upload UI.

Scope:
- Use lib/validation/files.ts when the user selects files.
- Show clear user-facing errors for unsupported type, too many files, file too large, and empty files.
- Keep valid file behavior local-only: valid files may still create demo review rows.
- Preserve Demo 2 / Tax Desk visual baseline.
- Do not call OCR.
- Do not add API routes.
- Do not add Supabase or storage.
- Do not redesign upload panel.

Acceptance:
- Selecting invalid files shows clear error copy.
- Selecting valid files creates queued/demo rows as before.
- More than 10 files is rejected before any OCR/API work.
- Files larger than 10 MB are rejected before any OCR/API work.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update TEST_PLAN.md only if behavior or test coverage changed.
- Summarize changed files and verification.
```

---

## T06: Add Upload Status Model

Goal:
- Add per-file status states without real OCR.

Depends on:
- T05.

Likely files:
- `types/receipt.ts`
- `components/receipt-flow/UploadPanel.tsx`
- `components/receipt-flow/ReceiptReviewTable.tsx`
- `app/page.tsx`

Completion criteria:
- UI can represent `queued`, `validating`, `ready`, `rejected`.
- No real OCR is added.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- TECH_SPEC.md
- IMPLEMENTATION_TASKS.md
- current upload/review components

Execute only task T06 from CODEX_TASK_PROMPTS.md: add upload status modeling.

Scope:
- Add typed upload/file statuses: queued, validating, ready, rejected.
- Show per-file or per-row status in the UI where it fits the existing design.
- Preserve current sample-row path and local demo behavior.
- Do not call OCR.
- Do not add API routes.
- Do not add storage.
- Do not migrate to production OCR statuses yet unless needed for clean typing.

Acceptance:
- Valid files can appear as queued/ready local rows.
- Rejected files have visible reason text.
- Existing sample output still works.
- Existing export/email modal still works.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If UI behavior changes, update qa/interaction-check.js as needed.
- Summarize changed files and verification.
```

---

## T07: Add OCR Shared Types And Provider Interface

Goal:
- Add OCR provider contracts without API integration.

Depends on:
- T06.

Likely files:
- `lib/ocr/types.ts`
- `lib/ocr/provider.ts`
- `types/receipt.ts`

Completion criteria:
- OCR shared types match `OCR_SPEC.md` and `API_CONTRACT.md`.
- No OpenAI code yet.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TECH_SPEC.md
- OCR_SPEC.md
- API_CONTRACT.md
- DATA_MODEL.md

Execute only task T07 from CODEX_TASK_PROMPTS.md: add OCR shared types and provider interface.

Scope:
- Create lib/ocr/types.ts and lib/ocr/provider.ts.
- Define ReceiptFileInput, ReceiptExtractionResult, ReceiptExtractionProvider, confidence types, warnings, and canonical OCR statuses.
- Align with OCR_SPEC.md and API_CONTRACT.md.
- Do not add mock provider yet unless tiny helper types require it.
- Do not add OpenAI.
- Do not create API routes yet.
- Do not change UI behavior.

Acceptance:
- Types are exported and ready for mock/openai providers.
- No secrets are introduced.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T08: Implement Mock OCR Provider

Goal:
- Add deterministic mock extraction for local development.

Depends on:
- T07.

Likely files:
- `lib/ocr/mock-provider.ts`
- `lib/ocr/normalize.ts`
- `lib/ocr/types.ts`

Completion criteria:
- Mock provider returns success, needs-review, and failed variants deterministically.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- OCR_SPEC.md
- API_CONTRACT.md
- TECH_SPEC.md
- lib/ocr/types.ts
- lib/ocr/provider.ts

Execute only task T08 from CODEX_TASK_PROMPTS.md: implement the mock OCR provider.

Scope:
- Create lib/ocr/mock-provider.ts.
- Optionally create lib/ocr/normalize.ts for mapping extraction results into receipt rows.
- Mock provider must return deterministic outputs based on filename or input order.
- Include at least:
  - ready result
  - needs_review result with warnings
  - failed result path or thrown provider-like error that can be handled by the API later
- Do not add OpenAI.
- Do not create API route yet unless absolutely needed by type checks.
- Do not change UI behavior.

Acceptance:
- Mock provider compiles.
- Mock result schema aligns with OCR_SPEC.md.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T09: Add `/api/ocr/extract` Mock Route And UI Integration

Goal:
- Connect upload flow to mock OCR API route.

Depends on:
- T08.

Likely files:
- `app/api/ocr/extract/route.ts`
- upload/review components
- `app/page.tsx`
- `qa/interaction-check.js`

Completion criteria:
- Uploading valid files calls `/api/ocr/extract`.
- Table populates from mock route.
- Failed/needs-review rows do not block UI.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- OCR_SPEC.md
- UX_FLOW_SPEC.md
- TEST_PLAN.md
- lib/ocr/mock-provider.ts
- current upload/review components

Execute only task T09 from CODEX_TASK_PROMPTS.md: add /api/ocr/extract using the mock provider and connect the UI to it.

Scope:
- Create app/api/ocr/extract/route.ts.
- Accept multipart/form-data with one or more files and optional sessionId.
- Validate files using existing validation utilities.
- Call the mock OCR provider only.
- Return rows/jobs matching API_CONTRACT.md.
- Update upload flow so valid files call the API route and populate the review table.
- Show processing/ready/needs_review/failed states in a way that fits current UI.
- Keep sample demo flow.
- Do not add OpenAI.
- Do not add Supabase or storage.
- Do not persist receipt files.

Acceptance:
- Valid upload triggers the mock OCR route.
- Mock rows populate the table.
- At least one needs_review case can be displayed.
- Failed rows remain editable or visible and do not block other rows.
- pnpm build passes.
- Interaction QA is updated if needed.

Before final response:
- Run pnpm build.
- Run or update qa/interaction-check.js if practical.
- Summarize changed files and verification.
```

---

## T10: Add OpenAI Provider Skeleton

Goal:
- Add OpenAI provider module gated by env, without wiring it as default.

Depends on:
- T09.

Likely files:
- `lib/ocr/openai-provider.ts`
- `lib/ocr/provider.ts`
- `ENV_SETUP.md`

Completion criteria:
- Provider validates env and throws safe errors if missing.
- No UI uses OpenAI yet.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- OCR_SPEC.md
- TECH_SPEC.md
- ENV_SETUP.md
- API_CONTRACT.md
- lib/ocr/types.ts
- lib/ocr/provider.ts

Execute only task T10 from CODEX_TASK_PROMPTS.md: add the OpenAI OCR provider skeleton.

Scope:
- Create lib/ocr/openai-provider.ts.
- The provider must read OPENAI_API_KEY and OPENAI_RECEIPT_MODEL only on the server.
- If env vars are missing, throw a safe typed/server error that does not leak secrets.
- Do not wire this provider as the default route provider yet.
- Do not add image preprocessing beyond function stubs unless needed.
- Do not persist files.
- Do not change UI behavior.
- Do not hard-code a final model name; use OPENAI_RECEIPT_MODEL.

Acceptance:
- Provider compiles.
- API keys are not exposed to client code.
- pnpm build passes.
- ENV_SETUP.md is updated only if env requirements change.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T11: Implement OpenAI Structured Extraction

Goal:
- Complete OpenAI provider extraction logic according to `OCR_SPEC.md`.

Depends on:
- T10.

Likely files:
- `lib/ocr/openai-provider.ts`
- `lib/ocr/normalize.ts`
- `OCR_SPEC.md`

Completion criteria:
- Provider sends image/PDF-page inputs to OpenAI vision model.
- Receives structured JSON result.
- Normalizes missing fields and warnings.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- OCR_SPEC.md
- API_CONTRACT.md
- TECH_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- lib/ocr/openai-provider.ts
- lib/ocr/types.ts

Execute only task T11 from CODEX_TASK_PROMPTS.md: implement OpenAI structured receipt extraction.

Scope:
- Complete lib/ocr/openai-provider.ts using the server-side OpenAI API.
- If the OpenAI SDK is not installed, install the required npm package directly and update package.json/pnpm-lock.yaml.
- Use OPENAI_RECEIPT_MODEL from environment.
- Add or update `.env.example` if it does not already document OPENAI_API_KEY and OPENAI_RECEIPT_MODEL.
- Use a strict structured output shape matching OCR_SPEC.md.
- Implement the OCR_SPEC prompt requirements:
  - no invented totals/dates/merchant
  - date normalized to YYYY-MM-DD
  - USD default only when receipt appears US-based
  - null for missing fields
  - warnings for unreadable/cropped/ambiguous fields
  - production category list
- Keep provider behind the provider abstraction.
- Do not call OpenAI from client components.
- Do not store raw OCR text long term.
- Do not log receipt contents.

Acceptance:
- Provider compiles.
- Missing env produces safe server-side error.
- Structured results normalize into ReceiptExtractionResult.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If OpenAI package/dependency is added, explain it and update package docs if needed.
- If real credentials are missing, do not block the implementation; report the exact env vars the user must provide.
- Summarize changed files and verification.
```

---

## T12: Switch OCR Route To Configurable Provider

Goal:
- Allow `/api/ocr/extract` to use mock or OpenAI by environment.

Depends on:
- T11.

Likely files:
- `app/api/ocr/extract/route.ts`
- `lib/ocr/provider.ts`
- `ENV_SETUP.md`

Completion criteria:
- Mock remains default for local if no OpenAI config.
- OpenAI can be enabled by env.
- Safe errors shown on provider failure.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- OCR_SPEC.md
- ENV_SETUP.md
- PRIVACY_SECURITY_SPEC.md
- app/api/ocr/extract/route.ts
- lib/ocr/provider.ts
- lib/ocr/mock-provider.ts
- lib/ocr/openai-provider.ts

Execute only task T12 from CODEX_TASK_PROMPTS.md: make the OCR route use a configurable provider.

Scope:
- Add provider selection that can use mock or OpenAI based on environment.
- Keep mock provider available for local development.
- Return API_CONTRACT.md errors on provider failures.
- Ensure OpenAI provider errors do not leak secrets or raw receipt contents.
- Track provider name and duration in the route response if useful for current contract.
- Do not add Supabase ocr_jobs yet unless explicitly required by current task.
- Do not add storage yet.

Acceptance:
- Local development works without OpenAI env by using mock provider.
- OpenAI can be enabled by env configuration.
- Failed provider calls return safe API errors or failed row statuses.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update ENV_SETUP.md only if provider selection env vars changed.
- Summarize changed files and verification.
```

---

## T13: Migrate Review Rows To Canonical Model

Goal:
- Align UI row state with canonical production model while preserving display formatting.

Depends on:
- T09 or T12.

Likely files:
- `types/receipt.ts`
- review components
- `app/page.tsx`

Completion criteria:
- Internal rows use numeric `total/tax`, currency, notes, source filename, lower-snake-case statuses.
- UI still displays user-friendly values.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TECH_SPEC.md
- API_CONTRACT.md
- EXPORT_SPEC.md
- UX_FLOW_SPEC.md
- current types and review components

Execute only task T13 from CODEX_TASK_PROMPTS.md: migrate review row state to the canonical production model.

Scope:
- Internal ReceiptRow should use:
  - numeric total/tax or null
  - currency
  - notes
  - sourceFilename
  - lower-snake-case statuses: processing, ready, needs_review, failed
  - warnings array
- UI can still display formatted currency with "$".
- Update sample rows to canonical internal data.
- Preserve visual output and current interactions.
- Do not add new review features yet such as delete/batch edit unless needed for the migration.
- Do not add export backend.
- Do not add Supabase.

Acceptance:
- Current visible page behaves the same.
- Internal data matches TECH_SPEC.md and API_CONTRACT.md.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update docs only if canonical type changes.
- Summarize changed files and verification.
```

---

## T14: Add Missing Fields And Warnings To Review Table

Goal:
- Add source filename, currency, notes, and warning states.

Depends on:
- T13.

Likely files:
- `components/receipt-flow/ReceiptReviewTable.tsx`
- `types/receipt.ts`
- `UX_FLOW_SPEC.md`

Completion criteria:
- User can edit required visible fields.
- Missing total/date is highlighted.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- TECH_SPEC.md
- API_CONTRACT.md
- current review table component

Execute only task T14 from CODEX_TASK_PROMPTS.md: add missing production fields and warning states to the review table.

Scope:
- Add support for sourceFilename, currency, notes, and warnings in the review table data model/UI.
- Keep the table usable and visually consistent with Demo 2.
- Highlight missing total or date.
- Clear warning state when a user manually fixes a valid field where practical.
- Keep table horizontally scrollable on mobile.
- Do not add delete row or batch edit in this task unless trivial.
- Do not add export backend.

Acceptance:
- User can view/edit visible fields.
- Missing total/date are visually flagged.
- Existing sample and upload/mock OCR flows still work.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update TEST_PLAN.md only if testing expectations changed.
- Summarize changed files and verification.
```

---

## T15: Add Row Delete And Batch Category Edit

Goal:
- Complete key review-table editing actions.

Depends on:
- T14.

Likely files:
- `components/receipt-flow/ReceiptReviewTable.tsx`
- `app/page.tsx`
- possibly `components/receipt-flow/ExportBar.tsx`

Completion criteria:
- User can delete rows.
- User can batch-change category for selected/all rows.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- IMPLEMENTATION_TASKS.md
- current review table component

Execute only task T15 from CODEX_TASK_PROMPTS.md: add row delete and batch category edit.

Scope:
- Add row delete action.
- Add batch category edit for selected rows or all rows, whichever fits the current UI cleanly.
- Use the production category list from OCR_SPEC.md.
- Keep the UI compact and aligned with Demo 2.
- Do not add saved history.
- Do not add backend persistence.
- Do not add OCR changes.

Acceptance:
- User can delete a row.
- User can batch-edit category.
- Export controls still reflect current rows.
- Empty table state is handled gracefully if all rows are deleted.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update interaction QA if needed.
- Summarize changed files and verification.
```

---

## T16: Add Source Receipt Preview Selection

Goal:
- Make receipt preview respond to selected row.

Depends on:
- T15.

Likely files:
- `components/receipt-flow/ReceiptPreview.tsx`
- `components/receipt-flow/ReceiptReviewTable.tsx`
- `app/page.tsx`

Completion criteria:
- Clicking/selecting a row updates preview.
- Failed/needs-review rows have useful preview text.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- design-qa.md
- current ReceiptPreview and ReceiptReviewTable components

Execute only task T16 from CODEX_TASK_PROMPTS.md: add source receipt preview selection.

Scope:
- Add selected-row state.
- Selecting a row updates the receipt preview area.
- For prototype/mock data, use deterministic receipt preview text tied to the selected row.
- Needs-review/failed rows should show useful preview/warning copy.
- Preserve Demo 2 visual style.
- Do not add image/PDF rendering yet unless already available from prior phases.
- Do not add storage.

Acceptance:
- User can select different rows.
- Receipt preview updates.
- Existing edit/delete/batch actions still work.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update qa/interaction-check.js if appropriate.
- Summarize changed files and verification.
```

---

## T17: Implement CSV Export Helper

Goal:
- Add server-safe CSV generation utility.

Depends on:
- T13.

Likely files:
- `lib/export/csv.ts`
- `types/receipt.ts`
- `EXPORT_SPEC.md`

Completion criteria:
- CSV utility follows column order and escaping rules.
- No API route yet unless trivial.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- EXPORT_SPEC.md
- API_CONTRACT.md
- TECH_SPEC.md
- types/receipt.ts

Execute only task T17 from CODEX_TASK_PROMPTS.md: implement the CSV export helper.

Scope:
- Create lib/export/csv.ts.
- Implement CSV generation with:
  - UTF-8-compatible text output
  - stable column order from EXPORT_SPEC.md
  - proper escaping for commas, quotes, and line breaks
  - numeric total/tax values without "$"
  - blank cells for null optional values
- Do not add API route yet unless needed for a simple local check.
- Do not add email gate integration yet.
- Do not log receipt contents.

Acceptance:
- CSV helper is typed.
- Helper can be unit-tested or manually inspected.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T18: Implement XLSX Export Helper

Goal:
- Add XLSX generation utility.

Depends on:
- T17.

Likely files:
- `package.json`
- `lib/export/xlsx.ts`
- `EXPORT_SPEC.md`

Completion criteria:
- XLSX helper creates one `Receipts` worksheet.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- EXPORT_SPEC.md
- API_CONTRACT.md
- TECH_SPEC.md
- package.json

Execute only task T18 from CODEX_TASK_PROMPTS.md: implement the XLSX export helper.

Scope:
- Add a suitable spreadsheet dependency only if not already available.
- Install the dependency directly and update package.json/pnpm-lock.yaml.
- Create lib/export/xlsx.ts.
- Generate an XLSX workbook with:
  - one worksheet named Receipts
  - header row
  - column order from EXPORT_SPEC.md
  - numeric totals/taxes
  - blank cells for null values
- Do not add API route yet unless needed for a simple local check.
- Do not add Google Sheets export.
- Do not add Supabase.

Acceptance:
- XLSX helper compiles.
- Dependency changes are minimal and justified.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If package.json changes, mention dependency added.
- If package installation fails because of registry/network issues, report the exact install command to rerun.
- Summarize changed files and verification.
```

---

## T19: Add CSV/XLSX API Routes And UI Download Flow

Goal:
- Generate real downloadable CSV/XLSX after email gate.

Depends on:
- T17, T18.

Likely files:
- `app/api/export/csv/route.ts`
- `app/api/export/xlsx/route.ts`
- `components/receipt-flow/ExportBar.tsx`
- `components/receipt-flow/EmailGateModal.tsx`

Completion criteria:
- Valid email unlocks CSV/XLSX download.
- Empty rows rejected.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- EXPORT_SPEC.md
- UX_FLOW_SPEC.md
- TEST_PLAN.md
- lib/export/csv.ts
- lib/export/xlsx.ts
- current ExportBar and EmailGateModal components

Execute only task T19 from CODEX_TASK_PROMPTS.md: add CSV/XLSX API routes and UI download flow.

Scope:
- Create app/api/export/csv/route.ts.
- Create app/api/export/xlsx/route.ts.
- Both routes require valid email and at least one row.
- Use API_CONTRACT.md request/response behavior.
- Wire UI so after email gate, CSV and Excel/XLSX can download real files.
- Keep Google Sheets as disabled, placeholder, or fallback unless already implemented later.
- Do not add Supabase lead persistence in this task unless it already exists.
- Do not add Google OAuth.

Acceptance:
- CSV downloads with correct filename and columns.
- XLSX downloads with one Receipts sheet.
- Invalid/empty export requests return safe errors.
- UI remains no-login.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If practical, manually verify CSV/XLSX response generation.
- Update TEST_PLAN.md only if commands or behavior changed.
- Summarize changed files and verification.
```

---

## T20: Add Supabase Server Client And SQL Notes

Goal:
- Add Supabase helpers and document required setup, without changing UI behavior.

Depends on:
- T19 or earlier if needed.

Likely files:
- `lib/supabase/server.ts`
- `lib/supabase/client.ts` only if needed
- `ENV_SETUP.md`
- `DATA_MODEL.md`

Completion criteria:
- Server helper reads env safely.
- No service-role key leaks client-side.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- DATA_MODEL.md
- ENV_SETUP.md
- PRIVACY_SECURITY_SPEC.md
- TECH_SPEC.md

Execute only task T20 from CODEX_TASK_PROMPTS.md: add Supabase server helpers and setup notes.

Scope:
- Add Supabase dependency only if needed.
- Install the dependency directly and update package.json/pnpm-lock.yaml.
- Create lib/supabase/server.ts for server-side Supabase access.
- Use SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY only server-side.
- Add or update `.env.example` with Supabase variables if missing.
- Create migration-ready SQL files under `supabase/migrations/` for the tables in DATA_MODEL.md if they do not already exist.
- Do not expose service-role key to client components.
- Do not implement leads route yet.
- Do not create user accounts.
- Update ENV_SETUP.md only if setup instructions change.

Acceptance:
- Server helper compiles.
- Missing env produces safe server-side error.
- No client bundle imports service-role helper.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Mention any dependency added.
- If Supabase project credentials are absent, leave safe missing-env behavior and list the exact user-only setup actions.
- Summarize changed files and verification.
```

---

## T21: Implement Leads API Route

Goal:
- Store email/export intent in Supabase.

Depends on:
- T20.

Likely files:
- `app/api/leads/route.ts`
- `lib/validation/email.ts`
- `lib/supabase/server.ts`

Completion criteria:
- `POST /api/leads` follows `API_CONTRACT.md`.
- No users table or login.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- DATA_MODEL.md
- ENV_SETUP.md
- PRIVACY_SECURITY_SPEC.md
- lib/supabase/server.ts

Execute only task T21 from CODEX_TASK_PROMPTS.md: implement the leads API route.

Scope:
- Create app/api/leads/route.ts.
- Validate email format.
- Accept exportFormat, receiptCount, sessionId, UTM, and referrer per API_CONTRACT.md.
- Insert into leads table.
- If the `leads` migration file does not exist, create or update migration-ready SQL under `supabase/migrations/`.
- Return leadId and exportUnlocked true.
- Handle duplicate emails gracefully; do not block export simply because email already exists.
- Do not add login.
- Do not add users table.
- Do not store receipt rows or receipt contents in leads.

Acceptance:
- Valid request creates lead record when Supabase is configured.
- Missing Supabase env returns safe server-side error.
- Invalid email returns invalid_email.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update DATA_MODEL.md/API_CONTRACT.md only if behavior changed.
- If real Supabase env vars are missing, keep the route safe and report exact env vars needed.
- Summarize changed files and verification.
```

---

## T22: Wire Email Gate To Leads API

Goal:
- Make email gate call `/api/leads` before export.

Depends on:
- T21.

Likely files:
- `components/receipt-flow/EmailGateModal.tsx`
- `app/page.tsx`
- `components/receipt-flow/ExportBar.tsx`

Completion criteria:
- Email submit creates lead before unlocking export.
- Local dev fallback/error copy is safe.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- UX_FLOW_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- current EmailGateModal and export components

Execute only task T22 from CODEX_TASK_PROMPTS.md: wire the email gate to the leads API.

Scope:
- On valid email submission, call POST /api/leads.
- Store leadId in local UI state for later export calls.
- Show user-friendly loading, success, and error states.
- Do not create an account.
- Do not require password.
- Do not block local development permanently if Supabase env is missing; show safe error or document setup behavior.
- Do not store receipt contents in the lead request.

Acceptance:
- Valid email attempts lead insert.
- UI unlocks export only after lead API success, unless explicitly using documented local mock behavior.
- Invalid email remains blocked.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update qa/interaction-check.js if behavior changed.
- Summarize changed files and verification.
```

---

## T23: Add Export Sessions Table Contract And API Route

Goal:
- Implement short-lived export session route for Google Sheets.

Depends on:
- T21.

Likely files:
- `app/api/export/session/route.ts`
- `DATA_MODEL.md`
- `lib/supabase/server.ts`

Completion criteria:
- `POST /api/export/session` stores rows with 30-minute expiry.
- No saved history behavior.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- DATA_MODEL.md
- EXPORT_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- lib/supabase/server.ts

Execute only task T23 from CODEX_TASK_PROMPTS.md: implement export sessions for Google Sheets.

Scope:
- Create app/api/export/session/route.ts.
- If the `export_sessions` migration file does not exist, create or update migration-ready SQL under `supabase/migrations/`.
- Validate email, exportFormat, and rows.
- Store reviewed rows in export_sessions with export_format google_sheets.
- Set expires_at to 30 minutes from creation.
- Return exportSessionId and expiresAt.
- Do not store original receipt files.
- Do not store raw OCR text.
- Do not use export_sessions as saved history.

Acceptance:
- Route follows API_CONTRACT.md.
- Payload contains only reviewed export rows needed for Google Sheets export.
- Expiry is 30 minutes.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update docs only if route behavior differs from contract.
- If Supabase env vars are missing, keep safe missing-env behavior and list required user setup.
- Summarize changed files and verification.
```

---

## T24: Add Google OAuth Start And Callback Routes

Goal:
- Add secure OAuth redirect flow using export sessions.

Depends on:
- T23.

Likely files:
- `app/api/google/oauth/start/route.ts`
- `app/api/google/oauth/callback/route.ts`
- `lib/export/google-sheets.ts`
- `ENV_SETUP.md`

Completion criteria:
- OAuth state is signed and linked to `exportSessionId`.
- Tokens stay server-side.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- EXPORT_SPEC.md
- ENV_SETUP.md
- PRIVACY_SECURITY_SPEC.md
- DATA_MODEL.md

Execute only task T24 from CODEX_TASK_PROMPTS.md: add Google OAuth start and callback routes.

Scope:
- Create app/api/google/oauth/start/route.ts.
- Create app/api/google/oauth/callback/route.ts.
- Install a Google API/OAuth dependency directly if needed and update package.json/pnpm-lock.yaml.
- OAuth start requires exportSessionId and email.
- Use EXPORT_SESSION_SECRET to sign/validate OAuth state.
- Use GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI server-side.
- Prefer Google Sheets scope from ENV_SETUP.md.
- Do not expose Google access tokens to browser code.
- Do not pass reviewed rows in URL query strings.
- Callback should validate state and export session before creating a sheet or should call a helper that does so.
- If Google credentials are missing, return/redirect with safe google_oauth_not_configured error.
- Add or update `.env.example` with Google OAuth variables and EXPORT_SESSION_SECRET if missing.

Acceptance:
- Routes compile.
- State signing/validation exists.
- Missing env is handled safely.
- Google access tokens remain server-side.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Document any Google console setup needed in ENV_SETUP.md if missing.
- If Google credentials/console setup are not available, still complete local routes/helpers and list user-only console actions.
- Summarize changed files and verification.
```

---

## T25: Implement Google Sheets Writer

Goal:
- Create a spreadsheet and write rows using server-side Google token.

Depends on:
- T24.

Likely files:
- `lib/export/google-sheets.ts`
- `app/api/export/google-sheets/route.ts`

Completion criteria:
- Creates `ReceiptFlow Receipts YYYY-MM-DD`.
- Writes columns in export order.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- API_CONTRACT.md
- EXPORT_SPEC.md
- DATA_MODEL.md
- PRIVACY_SECURITY_SPEC.md
- current Google OAuth route/helper files

Execute only task T25 from CODEX_TASK_PROMPTS.md: implement the Google Sheets writer.

Scope:
- Create or complete lib/export/google-sheets.ts.
- Install Google API dependency directly if not already present.
- Implement a server-side function that takes an access token and reviewed export rows from export_sessions.
- Create a new spreadsheet titled ReceiptFlow Receipts YYYY-MM-DD.
- Write one worksheet named Receipts.
- Use column order from EXPORT_SPEC.md.
- Freeze/header formatting can be implemented if straightforward.
- Mark export_session completed when successful.
- Log export_events success/failure if export_events helper already exists; otherwise keep this scoped.
- Do not expose access token to client code.

Acceptance:
- Google Sheets writer compiles.
- Data mapping follows EXPORT_SPEC.md.
- Failure returns safe error state.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If live Google credentials are missing, verify compile-time behavior and report the exact env/user console steps still needed.
- Summarize changed files and verification.
```

---

## T26: Wire Google Sheets UI Flow

Goal:
- Let user choose Sheets, email gate, create export session, start OAuth, and show fallback.

Depends on:
- T23-T25.

Likely files:
- `components/receipt-flow/ExportBar.tsx`
- `components/receipt-flow/EmailGateModal.tsx`
- `app/page.tsx`

Completion criteria:
- Sheets flow starts OAuth after email/export session.
- CSV/XLSX fallback remains visible.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- UX_FLOW_SPEC.md
- API_CONTRACT.md
- EXPORT_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- current export/email components

Execute only task T26 from CODEX_TASK_PROMPTS.md: wire the Google Sheets UI flow.

Scope:
- When user selects Sheets and submits valid email:
  - create lead if not already created
  - create export session
  - redirect to /api/google/oauth/start with exportSessionId and email
- Do not pass reviewed rows in URL query strings.
- Keep CSV/XLSX fallback available.
- Show clear error/fallback if export session or OAuth start fails.
- Preserve no-login UX.
- Do not add saved history.

Acceptance:
- Sheets flow uses export session before OAuth.
- No Google access token appears in browser state or client logs.
- CSV/XLSX fallback remains usable.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update interaction QA if practical.
- Summarize changed files and verification.
```

---

## T27: Add Temporary File Storage Helpers

Goal:
- Add Supabase Storage helper for private temporary uploads.

Depends on:
- T20.

Likely files:
- `lib/storage/temp-files.ts`
- `ENV_SETUP.md`
- `PRIVACY_SECURITY_SPEC.md`

Completion criteria:
- Helper uploads/deletes temporary files server-side.
- No public file URLs by default.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TECH_SPEC.md
- ENV_SETUP.md
- PRIVACY_SECURITY_SPEC.md
- DATA_MODEL.md

Execute only task T27 from CODEX_TASK_PROMPTS.md: add temporary file storage helpers.

Scope:
- Use Supabase Storage by default.
- Create lib/storage/temp-files.ts.
- Add or update storage-related `.env.example` entries if missing.
- Create migration-ready SQL or setup notes for storage bucket expectations if useful.
- Implement server-side helper functions for upload, read/download if needed, and delete.
- Use SUPABASE_STORAGE_BUCKET.
- Keep uploaded files private.
- Do not expose storage write credentials to browser code.
- Do not wire OCR route to storage yet unless necessary.
- Do not add saved history.

Acceptance:
- Helper compiles.
- Missing env returns safe server-side error.
- Files are private by default.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update ENV_SETUP.md only if setup changed.
- If Supabase storage bucket does not exist locally, prepare code/docs and list the exact bucket setup action.
- Summarize changed files and verification.
```

---

## T28: Add Cleanup Job Or Route

Goal:
- Delete temporary files and expired export sessions.

Depends on:
- T23, T27.

Likely files:
- `app/api/cleanup/temp/route.ts` or `lib/storage/cleanup.ts`
- `LAUNCH_CHECKLIST.md`
- `PRIVACY_SECURITY_SPEC.md`

Completion criteria:
- Cleanup deletes/marks expired records safely.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- PRIVACY_SECURITY_SPEC.md
- DATA_MODEL.md
- TECH_SPEC.md
- LAUNCH_CHECKLIST.md
- lib/storage/temp-files.ts

Execute only task T28 from CODEX_TASK_PROMPTS.md: add temporary cleanup support.

Scope:
- Implement cleanup logic for:
  - temporary receipt files older than configured retention
  - export_sessions expired beyond retention
- This can be a protected route, server helper, or scheduled-job-ready function.
- Do not expose cleanup publicly without protection.
- Do not delete lead/export metadata required for validation.
- Do not log receipt contents.

Acceptance:
- Cleanup logic compiles.
- Export sessions expire within 30 minutes and can be deleted within 24 hours.
- Temporary files can be deleted within TEMP_FILE_RETENTION_HOURS.
- pnpm build passes.
- LAUNCH_CHECKLIST.md reflects cleanup status/requirements if changed.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T29: Extract Reusable Tool Surface For SEO Routes

Goal:
- Make current tool reusable across multiple pages.

Depends on:
- T02 and ideally core UI stabilization.

Likely files:
- `components/receipt-flow/ReceiptFlowTool.tsx`
- `app/page.tsx`

Completion criteria:
- Current `/` renders reusable tool component.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- SEO_CONTENT_PLAN.md
- TECH_SPEC.md
- design-demos/UI_DESIGN_DIRECTIONS.md
- current app/page.tsx and receipt-flow components

Execute only task T29 from CODEX_TASK_PROMPTS.md: extract a reusable ReceiptFlow tool surface for SEO routes.

Scope:
- Create a reusable component such as components/receipt-flow/ReceiptFlowTool.tsx.
- The current / page should render this reusable tool without changing visual output.
- Support page-specific headline/subcopy props if clean.
- Preserve current Demo 2 visual baseline.
- Do not add new SEO routes yet.
- Do not change OCR/export behavior.

Acceptance:
- / still looks and behaves the same.
- Reusable tool component can be used by future SEO pages.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T30: Add `/receipt-to-spreadsheet` Page

Goal:
- Add primary SEO page using the reusable tool.

Depends on:
- T29.

Likely files:
- `app/receipt-to-spreadsheet/page.tsx`
- metadata helpers

Completion criteria:
- Route builds with unique metadata.
- Upload tool above fold.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- SEO_CONTENT_PLAN.md
- PRD.md
- TECH_SPEC.md
- current reusable ReceiptFlow tool component

Execute only task T30 from CODEX_TASK_PROMPTS.md: add the /receipt-to-spreadsheet SEO page.

Scope:
- Create app/receipt-to-spreadsheet/page.tsx.
- Use title, meta, H1, CTA, and intent from SEO_CONTENT_PLAN.md.
- Keep upload tool above the fold.
- Reuse existing tool component.
- Preserve no-login flow.
- Add only lightweight FAQ/internal links if it does not distract from the tool.
- Do not add all SEO pages in this task.
- Do not redesign core tool.

Acceptance:
- /receipt-to-spreadsheet builds.
- Metadata is unique.
- Upload is visible above the fold.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T31: Add Sheets And CSV SEO Pages

Goal:
- Add `/scan-receipts-to-google-sheets` and `/receipt-to-csv`.

Depends on:
- T30.

Likely files:
- `app/scan-receipts-to-google-sheets/page.tsx`
- `app/receipt-to-csv/page.tsx`
- shared FAQ/internal links

Completion criteria:
- Both routes build with unique metadata.
- Tool remains above fold.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- SEO_CONTENT_PLAN.md
- PRD.md
- design-demos/UI_DESIGN_DIRECTIONS.md
- current reusable ReceiptFlow tool component

Execute only task T31 from CODEX_TASK_PROMPTS.md: add the Google Sheets and CSV SEO pages.

Scope:
- Create app/scan-receipts-to-google-sheets/page.tsx.
- Create app/receipt-to-csv/page.tsx.
- Use SEO_CONTENT_PLAN.md title, meta, H1, CTA, and intent.
- Keep upload tool above the fold on both pages.
- Add internal links between the three launch pages.
- For /scan-receipts-to-google-sheets, adapt messaging toward Sheets but do not redesign into Demo 4 unless explicitly requested.
- Do not add later pages such as bookkeeper/taxes/ocr in this task.

Acceptance:
- Both routes build.
- Metadata is unique per route.
- Upload remains no-login and above the fold.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize changed files and verification.
```

---

## T31A: Build Keyword Evidence Matrix

Goal:
- Turn the overseas SEO/growth research direction into a source-backed keyword matrix.

Depends on:
- T30-T31 preferred, but can be documentation-only before implementation.

Likely files:
- `SEO_CONTENT_PLAN.md`
- optionally `docs/seo-keyword-research.md` if the report becomes long

Completion criteria:
- Keywords are grouped by intent, page target, priority, negative match status, and evidence source.
- Paid-tool limits are stated clearly instead of inventing metrics.
- No product scope changes are introduced.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Act as an overseas SEO and growth specialist for ReceiptFlow.

Read these files before editing:
- AGENTS.md
- PRD.md
- SEO_CONTENT_PLAN.md
- TECH_SPEC.md
- current app SEO routes

Execute only task T31A from CODEX_TASK_PROMPTS.md: build a keyword evidence matrix for ReceiptFlow.

Scope:
- Focus only on the US English market.
- Research and organize keywords around the no-login receipt-to-spreadsheet workflow.
- Required keyword clusters:
  - receipt to spreadsheet / receipt to excel
  - scan receipts to excel
  - receipt to csv / receipt to csv converter
  - scan receipts to google sheets
  - receipt OCR online
  - receipt scanner for taxes
  - receipt scanner for small business / business
  - receipt organizer for bookkeepers
- Include negative/excluded keyword groups:
  - cash back
  - rewards
  - gift cards
  - Fetch / Receipt Hog style rewards apps
  - fake receipt
  - receipt printer
  - template-only intent when it does not involve OCR/upload
- Use available public evidence:
  - Google Autocomplete
  - Google Trends links or screenshots/notes when accessible
  - Google Ads Keyword Planner only if account access is available
  - Similarweb/Semrush/Ahrefs only if public pages or credentials are available
  - SERP competitor pages and pricing pages
- If a paid tool blocks access or requires login, state that limitation and do not fabricate search volume, CPC, KD, traffic, or backlink numbers.
- Separate observed evidence from inferred recommendations.
- Do not add login, accounting-suite positioning, cashback/rewards positioning, QuickBooks/Xero integration, saved history, Stripe, or broad feature changes.

Output:
- Add or update a Markdown keyword matrix with columns:
  - keyword
  - intent
  - funnel stage
  - priority P0/P1/P2
  - target page
  - evidence source URL/tool
  - observed metric if available
  - inferred note
  - action
- Keep exact source URLs.

Acceptance:
- Matrix clearly tells a future Codex run which pages to build and which keywords to avoid.
- No unverified paid-tool metrics are presented as facts.
- Documentation-only task; pnpm build is not required unless code changes are made.

Before final response:
- Summarize sources used, data limitations, changed files, and recommended next task.
```

---

## T31B: Expand SEO Page Cluster Without Redesign

Goal:
- Add the next high-intent SEO pages while preserving the existing tool-first UX.

Depends on:
- T29-T31.
- T31A recommended.

Likely files:
- `app/receipt-to-excel/page.tsx`
- `app/scan-receipts-to-excel/page.tsx`
- `app/receipt-ocr-online/page.tsx`
- `app/receipt-scanner-for-taxes/page.tsx`
- `app/receipt-scanner-for-small-business/page.tsx`
- `app/sitemap.ts`
- shared SEO content/helpers if present
- `SEO_CONTENT_PLAN.md`

Completion criteria:
- New pages build with unique metadata and exact-intent H1s.
- Upload tool remains above the fold.
- Pages link to each other without keyword stuffing.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- PRD.md
- SEO_CONTENT_PLAN.md
- TECH_SPEC.md
- UX_FLOW_SPEC.md
- design-qa.md
- current SEO route files
- current reusable ReceiptFlow tool component

Execute only task T31B from CODEX_TASK_PROMPTS.md: expand the SEO page cluster without redesigning the app.

Scope:
- Add only high-intent acquisition pages that match ReceiptFlow's current product:
  - /receipt-to-excel
  - /scan-receipts-to-excel
  - /receipt-ocr-online
  - /receipt-scanner-for-taxes
  - /receipt-scanner-for-small-business
- Each page must:
  - use one exact-intent H1
  - have unique title and meta description
  - show the upload tool above the fold
  - include short practical copy, example output fields, privacy/no-login copy, FAQ, and internal links
  - reuse the existing ReceiptFlow tool component
- Preserve Demo 2 / Tax Desk visual baseline.
- Do not create a marketing-only landing page.
- Do not hide upload below long content.
- Do not keyword-stuff every page with every keyword.
- Do not claim tax compliance, accounting integration, cashback, rewards, or guaranteed IRS-ready output.
- Do not add login, saved history, Stripe, QuickBooks/Xero, employee workflows, or account settings.

Acceptance:
- All new routes build.
- `app/sitemap.ts` includes crawlable new routes if sitemap is manually maintained.
- Existing three launch pages still build.
- Upload remains no-login and above the fold on desktop and mobile.
- pnpm build passes.

Before final response:
- Run pnpm build.
- If visual output changes materially, run/update visual QA per AGENTS.md.
- Summarize changed files, routes added, metadata choices, and verification.
```

---

## T31C: Prepare Google Ads Test Pack

Goal:
- Create a practical Google Ads launch pack for exact/phrase-match validation.

Depends on:
- T31A recommended.
- T31B recommended for matching landing pages.

Likely files:
- `docs/google-ads-test-pack.md` or `SEO_CONTENT_PLAN.md`

Completion criteria:
- Ad groups, keywords, negative keywords, landing pages, copy, and measurement events are specified.
- The plan avoids broad-match waste and off-positioning.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Act as a performance marketer for a US no-login receipt-to-spreadsheet tool.

Read these files before editing:
- AGENTS.md
- PRD.md
- SEO_CONTENT_PLAN.md
- TECH_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- current SEO routes
- analytics event helper if present

Execute only task T31C from CODEX_TASK_PROMPTS.md: prepare a Google Ads test pack for ReceiptFlow.

Scope:
- Create a Markdown Google Ads test plan.
- Use only exact and phrase match for the first test.
- Required ad groups:
  - Receipt to Spreadsheet / Excel
  - Receipt to CSV
  - Scan Receipts to Google Sheets
  - Receipt Scanner for Taxes
  - Receipt OCR Online
- For each ad group include:
  - exact/phrase keywords
  - negative keywords
  - matching landing page
  - 2-3 headline variants
  - 2 description variants
  - primary conversion event
  - budget/cap recommendation
  - stop/scale rule
- Required negative keywords:
  - cash back
  - rewards
  - gift cards
  - fetch
  - receipt hog
  - fake receipt
  - receipt printer
  - template
  - job
  - salary
- Do not recommend broad match until upload/email/export conversion data exists.
- Do not promise accounting/tax compliance.
- Do not use competitor trademarks in ad copy.
- Do not send receipt contents, merchant names, totals, filenames, or raw OCR text to analytics.

Acceptance:
- A future operator can copy the plan into Google Ads with minimal interpretation.
- Every ad group maps to a specific landing page.
- Wasteful rewards/cashback intent is explicitly excluded.
- Documentation-only task; pnpm build is not required unless code changes are made.

Before final response:
- Summarize changed files, campaign structure, and remaining account-only setup actions.
```

---

## T31D: Create 30-Day Organic Growth Experiment Plan

Goal:
- Convert SEO research into a 30-day founder-executable growth plan.

Depends on:
- T31A recommended.

Likely files:
- `docs/organic-growth-plan.md` or `SEO_CONTENT_PLAN.md`

Completion criteria:
- Weekly experiments, distribution channels, assets, KPIs, and no-go boundaries are documented.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Act as an overseas website growth operator for ReceiptFlow.

Read these files before editing:
- AGENTS.md
- PRD.md
- SEO_CONTENT_PLAN.md
- TECH_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- LAUNCH_CHECKLIST.md

Execute only task T31D from CODEX_TASK_PROMPTS.md: create a 30-day organic growth experiment plan.

Scope:
- Create a Markdown plan for the US market.
- Focus on low-budget channels:
  - SEO page publishing
  - Google Sheets/Excel workflow content
  - tax-season content
  - founder-led Reddit/Quora/HN-style answers where appropriate
  - Product Hunt and AI/tool directories
  - bookkeeper/freelancer outreach
  - template lead magnets
- Include weekly plan for days 1-30.
- Include required assets, owner actions, target KPI, tracking event, and decision rule for each experiment.
- Respect ReceiptFlow's V1 scope:
  - no login
  - no saved receipt history
  - no accounting-suite claims
  - no tax filing claims
  - no cashback/rewards positioning
  - no QuickBooks/Xero integrations unless explicitly built later
- Include privacy-safe analytics requirements.
- Separate actions Codex can do locally from user-only actions like posting from real accounts, accessing Google Ads, or submitting to directories.

Acceptance:
- Plan is concrete enough for Codex or a founder to execute week by week.
- Each experiment has a KPI and stop/continue rule.
- No tactic depends on spam, fake reviews, scraped private data, copyright infringement, or platform rule evasion.
- Documentation-only task; pnpm build is not required unless code changes are made.

Before final response:
- Summarize changed files, first 7-day actions, and any user-only actions.
```

---

## T32: Add Analytics Event Helper

Goal:
- Add privacy-safe analytics event abstraction.

Depends on:
- Stable UI.

Likely files:
- `lib/analytics/events.ts`
- `TECH_SPEC.md`
- `PRIVACY_SECURITY_SPEC.md`

Completion criteria:
- Helper defines allowed event names.
- Does not send receipt contents.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TECH_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- TEST_PLAN.md

Execute only task T32 from CODEX_TASK_PROMPTS.md: add a privacy-safe analytics event helper.

Scope:
- Create lib/analytics/events.ts.
- Define allowed event names from TECH_SPEC.md.
- Implement a no-op or console-safe local provider unless analytics env is configured.
- Do not send receipt content, merchant names, totals, raw OCR text, or source filenames to analytics.
- Do not add a third-party analytics dependency unless necessary and justified.
- Do not change UI behavior beyond event calls if added.

Acceptance:
- Event helper compiles.
- Receipt contents cannot be accidentally included by the typed event payloads.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update docs if event names change.
- Summarize changed files and verification.
```

---

## T33: Add Supabase-Backed Rate Limits

Goal:
- Enforce upload/OCR/export limits before public launch.

Depends on:
- T20.

Likely files:
- `lib/rate-limit/limits.ts`
- API routes
- `DATA_MODEL.md`

Completion criteria:
- Rate-limit helper uses `rate_limits`.
- API routes can call helper.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- DATA_MODEL.md
- TECH_SPEC.md
- API_CONTRACT.md
- PRIVACY_SECURITY_SPEC.md
- LAUNCH_CHECKLIST.md

Execute only task T33 from CODEX_TASK_PROMPTS.md: add Supabase-backed rate limiting.

Scope:
- Create lib/rate-limit/limits.ts.
- If the `rate_limits` migration file does not exist, create or update migration-ready SQL under `supabase/migrations/`.
- Use rate_limits table from DATA_MODEL.md.
- Support limits by IP and by email.
- Support actions: upload, ocr, export.
- Add helper calls to relevant API routes if they already exist.
- If some API routes do not exist yet, implement helper only and document intended integration.
- Do not log receipt contents.
- Do not block local development permanently if Supabase env is missing; use safe server errors or documented mock behavior.

Acceptance:
- Rate-limit helper compiles.
- Relevant existing API routes use it or integration points are documented.
- Public launch checklist still reflects rate limiting requirement.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Update DATA_MODEL.md/API_CONTRACT.md only if behavior changes.
- If Supabase env vars are missing, keep safe missing-env behavior and list required user setup.
- Summarize changed files and verification.
```

---

## T34: Add End-To-End Smoke QA Script

Goal:
- Add a smoke script for main local flow.

Depends on:
- Core UI and export paths.

Likely files:
- `qa/smoke-check.js`
- `TEST_PLAN.md`

Completion criteria:
- Script validates homepage and key user flow.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TEST_PLAN.md
- CODEX_RUNBOOK.md
- existing qa scripts

Execute only task T34 from CODEX_TASK_PROMPTS.md: add an end-to-end smoke QA script.

Scope:
- Create qa/smoke-check.js or extend existing QA scripts.
- Cover the main local flow:
  - page loads
  - upload/sample path works
  - review edit works
  - email modal works
  - export controls are reachable
- If real CSV/XLSX export exists, include those checks.
- Keep script deterministic.
- Do not add a heavy test framework unless clearly needed.

Acceptance:
- Smoke script can run against local dev server.
- TEST_PLAN.md includes the command if new.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Run smoke script if a local server is available or start one if practical.
- Summarize changed files and verification.
```

---

## T35: Mobile And Visual QA Pass

Goal:
- Verify responsive UI and update visual QA artifacts.

Depends on:
- UI routes/components stable.

Likely files:
- `qa/capture-implementation.js`
- `design-qa.md`
- screenshots under `qa/`

Completion criteria:
- Desktop and mobile screenshots captured.
- P0/P1/P2 issues fixed or documented.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- TEST_PLAN.md
- design-qa.md
- design-demos/UI_DESIGN_DIRECTIONS.md
- current app/components

Execute only task T35 from CODEX_TASK_PROMPTS.md: run a mobile and visual QA pass.

Scope:
- Capture desktop 1440x1024 and mobile 390x844 screenshots.
- Compare current UI against Demo 2 / Tax Desk visual baseline for desktop.
- Check mobile for:
  - no text overlap
  - upload above preview
  - table horizontal scroll
  - export controls usable
  - modal fits viewport
- Fix P0/P1/P2 visual or responsive issues.
- Do not redesign the product.
- Update design-qa.md with evidence and final result.

Acceptance:
- pnpm build passes.
- design-qa.md reflects latest QA.
- Screenshots are saved under qa/.
- No unresolved P0/P1/P2 visual issues remain.

Before final response:
- Run pnpm build.
- Run screenshot capture scripts or create/update them if needed.
- Summarize changed files, screenshots, and verification.
```

---

## T36: Launch Checklist Audit

Goal:
- Review all launch docs and code status before public release.

Depends on:
- MVP features implemented.

Likely files:
- `LAUNCH_CHECKLIST.md`
- `CTO_TECHNICAL_REVIEW.md`
- `TEST_PLAN.md`

Completion criteria:
- Checklist reflects real status.
- Known gaps are documented.
- `pnpm build` passes.

Complete Codex prompt:

```text
You are working in D:\CH项目\ReceiptFlow.

Read these files before editing:
- AGENTS.md
- CTO_TECHNICAL_REVIEW.md
- LAUNCH_CHECKLIST.md
- TEST_PLAN.md
- PRD.md
- TECH_SPEC.md
- PRIVACY_SECURITY_SPEC.md
- current code and API routes

Execute only task T36 from CODEX_TASK_PROMPTS.md: perform a launch checklist audit.

Scope:
- Inspect code and docs against LAUNCH_CHECKLIST.md.
- Mark only items that are actually complete.
- Add a Known Limitations section if anything is intentionally not complete.
- Confirm V1 non-goals are still respected.
- Confirm privacy copy matches actual retention behavior.
- Confirm public launch blockers from CTO_TECHNICAL_REVIEW.md are resolved or still listed.
- Do not implement missing product features in this task unless they are tiny documentation fixes.

Acceptance:
- LAUNCH_CHECKLIST.md accurately reflects current status.
- TEST_PLAN.md is consistent with available tests.
- pnpm build passes.

Before final response:
- Run pnpm build.
- Summarize launch readiness, blockers, changed files, and verification.
```

