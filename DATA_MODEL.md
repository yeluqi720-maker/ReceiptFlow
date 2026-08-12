# ReceiptFlow Data Model

## 1. Principles

- No user accounts in V1.
- Do not store long-term receipt history.
- Store only lead and operational metadata needed for validation.
- Avoid storing raw receipt contents unless temporary processing requires it.
- Short-lived export sessions are allowed only to bridge Google OAuth.

## 2. Tables

### `leads`

Purpose:
- Store emails captured before export.

```sql
create table leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  export_format text not null check (export_format in ('csv', 'xlsx', 'google_sheets')),
  receipt_count integer not null default 0,
  session_id text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  created_at timestamptz not null default now()
);

create index leads_email_idx on leads (email);
create index leads_created_at_idx on leads (created_at);
```

### `ocr_jobs`

Purpose:
- Track OCR processing and cost without keeping user history.

```sql
create table ocr_jobs (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  source_filename text not null,
  status text not null check (status in ('processing', 'ready', 'needs_review', 'failed')),
  provider text,
  estimated_cost numeric(10, 6),
  duration_ms integer,
  error_message text,
  warning_count integer not null default 0,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index ocr_jobs_session_id_idx on ocr_jobs (session_id);
create index ocr_jobs_created_at_idx on ocr_jobs (created_at);
```

### `export_events`

Purpose:
- Track export usage and failures.

```sql
create table export_events (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  session_id text,
  format text not null check (format in ('csv', 'xlsx', 'google_sheets')),
  receipt_count integer not null default 0,
  success boolean not null,
  error_message text,
  created_at timestamptz not null default now()
);

create index export_events_email_idx on export_events (email);
create index export_events_created_at_idx on export_events (created_at);
```

### `export_sessions`

Purpose:
- Temporarily store reviewed rows during Google OAuth.
- This is not user history.

```sql
create table export_sessions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  lead_id uuid references leads(id) on delete set null,
  session_id text,
  export_format text not null check (export_format in ('google_sheets')),
  payload jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'completed', 'expired', 'failed')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

create index export_sessions_email_idx on export_sessions (email);
create index export_sessions_expires_at_idx on export_sessions (expires_at);
```

Payload rule:
- Store only reviewed export rows.
- Do not store original receipt files or raw OCR text.
- Expire within 30 minutes.

### `rate_limits`

Purpose:
- Enforce anonymous cost controls.

```sql
create table rate_limits (
  id uuid primary key default gen_random_uuid(),
  key text not null,
  scope text not null check (scope in ('ip', 'email')),
  action text not null check (action in ('upload', 'ocr', 'export')),
  count integer not null default 0,
  window_start timestamptz not null,
  window_end timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (key, scope, action, window_start)
);

create index rate_limits_lookup_idx on rate_limits (key, scope, action, window_end);
```

## 3. Session Data

Client may generate a temporary `sessionId`.

Session data can live:
- In browser memory during V1 prototype.
- In `export_sessions` for Google Sheets OAuth callback.

No saved session history should be shown to users.

## 4. Receipt Row JSON

```ts
type ReceiptRow = {
  id: string
  sourceFilename: string
  merchant: string
  date: string
  category: string
  total: number | null
  tax: number | null
  currency: string
  notes: string
  status: "processing" | "ready" | "needs_review" | "failed"
  confidence?: Record<string, number>
  warnings: string[]
}
```

## 5. RLS Guidance

V1 can use server-only writes with service role key.

Migration-ready SQL:
- `supabase/migrations/202607280001_initial_receiptflow_tables.sql`

The migration grants `service_role` access to V1 operational tables because the app uses server-only Supabase REST helpers.

If direct client access is later introduced:
- Enable RLS.
- Do not allow public reads of `leads`, `ocr_jobs`, or `export_events`.
- Allow anonymous inserts only through carefully constrained policies, or prefer server routes.

## 6. Data Retention

- Temporary uploaded files: delete within 24 hours.
- Export sessions: expire within 30 minutes and delete within 24 hours.
- OCR job metadata: can be retained for operational analytics.
- Lead/export metadata: retained for business validation.
- Raw OCR text: do not persist in V1 unless temporarily needed for debugging, and never beyond retention policy.
