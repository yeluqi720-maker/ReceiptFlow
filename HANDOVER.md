# ReceiptFlow Handover

## What This Project Is

ReceiptFlow is a no-login, email-gated receipt-to-spreadsheet web tool for the US market.

Core product promise:

> Receipts in. Clean spreadsheet out.

V1 should let users upload receipt images/PDFs/screenshots, review extracted rows, enter email before export, then export to CSV, XLSX, or Google Sheets.

The current implementation is not a production OCR/export system yet. It is an interactive Next.js prototype using local state.

## Current Workspace

Project path:

```text
D:\CH项目\ReceiptFlow
```

Current stack:
- Next.js App Router
- TypeScript
- React
- Tailwind CSS
- `lucide-react`
- pnpm

Current route:
- `/` renders the prototype.

Selected visual direction:
- Demo 2 / Tax Desk.

Do not switch visual baseline back to Demo 1. Demo 1 is only a future A/B test candidate.

## What Has Been Completed

### Product And Technical Docs

The project now has a complete Codex-supporting documentation set:

- `PRD.md`: product scope and V1 decisions.
- `TECH_SPEC.md`: technical architecture and boundaries.
- `IMPLEMENTATION_TASKS.md`: phased implementation plan.
- `CODEX_TASK_PROMPTS.md`: 36 granular copy-ready Codex task prompts.
- `CODEX_RUNBOOK.md`: how to operate Codex on this repo.
- `AGENTS.md`: project-level Codex instructions and constraints.
- `CTO_TECHNICAL_REVIEW.md`: CTO review, risks, architecture decisions.
- `API_CONTRACT.md`: API route contracts.
- `DATA_MODEL.md`: Supabase schema, including `leads`, `ocr_jobs`, `export_events`, `export_sessions`, `rate_limits`.
- `OCR_SPEC.md`: OCR provider/prompt/schema/confidence rules.
- `EXPORT_SPEC.md`: CSV/XLSX/Google Sheets export rules.
- `UX_FLOW_SPEC.md`: frontend state flow.
- `ENV_SETUP.md`: environment variables and setup.
- `TEST_PLAN.md`: test plan.
- `SEO_CONTENT_PLAN.md`: SEO route plan.
- `PRIVACY_SECURITY_SPEC.md`: privacy/security rules.
- `LAUNCH_CHECKLIST.md`: public launch checklist.
- `design-qa.md`: visual QA result for the current prototype.

### UI Design

Five visual demos were created in:

```text
design-demos/
```

Important files:
- `design-demos/receiptflow-ui-variants.html`
- `design-demos/receiptflow-demo-1.png`
- `design-demos/receiptflow-demo-2.png`
- `design-demos/receiptflow-demo-3.png`
- `design-demos/receiptflow-demo-4.png`
- `design-demos/receiptflow-demo-5.png`
- `design-demos/UI_DESIGN_DIRECTIONS.md`

The user selected Demo 2.

### Current Code

Implemented:
- Next.js app skeleton.
- Tax Desk first-screen UI in `app/page.tsx`.
- Global styling in `app/globals.css`.
- Upload button with local file selection.
- Sample data loading.
- Editable receipt rows.
- Category select.
- CSV/Excel/Sheets format switching.
- Email gate modal.
- Basic local validation of email format.

Current key code files:
- `app/page.tsx`
- `app/layout.tsx`
- `app/globals.css`
- `package.json`
- `tailwind.config.ts`
- `pnpm-workspace.yaml`

### QA Artifacts

QA files:
- `qa/capture-implementation.js`
- `qa/interaction-check.js`
- `qa/implementation-demo2.png`
- `qa/comparison-demo2.png`

Visual QA result:
- `design-qa.md` says `final result: passed`.

Build status:
- `pnpm build` passes.

## Current State / What Is Not Done Yet

The project is currently at the end of Phase 0.

Next recommended implementation phase:

```text
Phase 1: Componentize Current Prototype
```

This is documented in:

```text
IMPLEMENTATION_TASKS.md
CODEX_TASK_PROMPTS.md
```

Current gaps:
- `app/page.tsx` is still a single large component.
- No real OCR.
- No API routes.
- No real CSV/XLSX download.
- No Supabase integration.
- No Google OAuth.
- No temporary file storage.
- No rate limiting.
- No production SEO routes yet.

## Current Blocker

There is no technical blocker right now.

The main project risk is sequencing: the app should be componentized and stabilized before adding OCR, Supabase, Google OAuth, export APIs, or SEO pages. Starting integrations too early will make the current large `app/page.tsx` harder to maintain and easier to regress visually.

Operational note:
- This workspace does not currently appear to be a Git repository from `D:\CH项目\ReceiptFlow`; `git status --short` returned `fatal: not a git repository`.
- Continue carefully without relying on git diff unless a future session initializes or locates the actual repository root.

## The Next Step

Use this prompt in the next Codex session:

```text
Read AGENTS.md, CTO_TECHNICAL_REVIEW.md, TECH_SPEC.md, IMPLEMENTATION_TASKS.md, CODEX_RUNBOOK.md, and CODEX_TASK_PROMPTS.md.
Execute CODEX_TASK_PROMPTS.md task T01: Extract Shared Types And Constants.
Preserve the current Demo 2 / Tax Desk visual output and interactions.
Do not add OCR, API routes, Supabase, storage, export backend, analytics, or SEO routes.
Run pnpm build before handoff.
```

After T01, continue with:

```text
T02: Extract UI Components
T03: Add Component-Level Interaction QA Script
```

Do not jump straight to OpenAI OCR or Supabase before componentization unless the user explicitly asks.

## Critical Architecture Decisions Already Made

Do not re-decide these unless the user explicitly asks:

- V1 is no-login.
- V1 has no saved receipt history.
- V1 does not add a `users` table.
- Email is required before export.
- CSV, XLSX, and Google Sheets are V1 export formats.
- Supabase is the default persistence boundary.
- Supabase Storage is the default temporary file storage choice.
- Google Sheets export must use short-lived server-side `export_sessions`.
- Do not pass reviewed receipt rows through Google OAuth URL query strings.
- Do not expose Google access tokens to browser code.
- Do not expose OpenAI keys, Supabase service-role keys, or storage write credentials to browser code.
- Public launch is blocked until Supabase-backed rate limiting and temporary cleanup exist.
- Current V1 visual baseline is Demo 2 / Tax Desk.

## Important Prototype Type Difference

Current `app/page.tsx` still uses prototype-friendly data:

- display totals like `$142.88`
- title-case statuses like `Ready` and `Needs review`

Canonical production model uses:

- numeric `total` and `tax`
- statuses: `processing`, `ready`, `needs_review`, `failed`

Do not force this migration during T01/T02 unless the task explicitly says so. First componentize without changing visuals/behavior. The canonical migration is covered later in `CODEX_TASK_PROMPTS.md` T13.

## Known Setup Rules

The user explicitly asked:

If a task needs environment setup, dependency installation, plugins, SDKs, config files, SQL/migrations, or third-party integration code, Codex should do as much of it directly as possible.

Codex should only hand back user actions for things that cannot be completed locally:

- real secret/API key values
- third-party account creation
- dashboard approvals
- OAuth consent publishing
- production env-var entry when no authenticated CLI/session exists

Even then, Codex must prepare local code, `.env.example`, docs, and verification steps.

## Pitfalls Already Hit

### 1. PowerShell And Here-Docs

Do not use Bash-style here-doc syntax like:

```bash
python - <<'PY'
```

This fails in PowerShell. Use PowerShell here-string piping instead:

```powershell
@'
print("hello")
'@ | python -
```

### 2. npm PowerShell Script Policy

`npm -v` failed because PowerShell script execution was disabled for `npm.ps1`.

Use bundled pnpm instead:

```text
C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd
```

Normal command from project root:

```powershell
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd" build
```

### 3. pnpm `sharp` Build Approval

pnpm initially failed because `sharp` build scripts were blocked.

This was fixed with:

```text
pnpm-workspace.yaml
```

Current contents allow `sharp` builds. Do not remove this file unless the dependency policy changes.

### 4. Browser/Playwright Issues

Node REPL Playwright could not find browser binaries in one path.

The shell-based screenshot scripts worked when `NODE_PATH` was pointed at bundled node modules:

```powershell
$env:NODE_PATH="C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" "D:\CH项目\ReceiptFlow\qa\capture-implementation.js"
```

### 5. Chinese Path Encoding In Generated Docs

At one point prompts contained corrupted path text:

```text
D:\CH椤圭洰\ReceiptFlow
```

This was fixed to:

```text
D:\CH项目\ReceiptFlow
```

If future generated docs show corrupted Chinese path text, fix it immediately.

### 6. Product Design Plugin Rule

The product design workflow required a design brief gate and visual target before implementation. That was satisfied:

- PRD was read.
- Demo options were generated.
- User selected Demo 2.
- Demo 2 was implemented.

Do not reopen visual exploration unless the user asks.

### 7. Do Not Use Long-Lived Export Payloads

Google Sheets OAuth must not pass rows in query strings or store them as user history.

Use `export_sessions`:

- expires in 30 minutes
- deleted within 24 hours
- stores only reviewed export rows
- no raw receipt files or OCR text

## Verification Commands

From project root:

```powershell
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd" build
```

Local dev server:

```powershell
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin\fallback\pnpm.cmd" dev --hostname 127.0.0.1 --port 3000
```

Current local URL:

```text
http://127.0.0.1:3000
```

QA screenshot:

```powershell
$env:NODE_PATH="C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" "D:\CH项目\ReceiptFlow\qa\capture-implementation.js"
```

Interaction check:

```powershell
$env:NODE_PATH="C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
& "C:\Users\Administrator\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" "D:\CH项目\ReceiptFlow\qa\interaction-check.js"
```

## How To Continue Safely

Start with small tasks from `CODEX_TASK_PROMPTS.md`.

Recommended immediate sequence:

1. T01: Extract Shared Types And Constants.
2. T02: Extract UI Components.
3. T03: Add Component-Level Interaction QA Script.
4. T04: Add File Validation Utilities.
5. T05: Wire File Validation Into Upload Panel.

After each task:

- run `pnpm build`
- update docs only if behavior changed
- do not introduce V1 non-goals
- keep Demo 2 visual baseline stable
