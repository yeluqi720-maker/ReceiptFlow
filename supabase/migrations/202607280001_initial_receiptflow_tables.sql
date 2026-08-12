create extension if not exists pgcrypto;

create table if not exists leads (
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

create index if not exists leads_email_idx on leads (email);
create index if not exists leads_created_at_idx on leads (created_at);

create table if not exists ocr_jobs (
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

create index if not exists ocr_jobs_session_id_idx on ocr_jobs (session_id);
create index if not exists ocr_jobs_created_at_idx on ocr_jobs (created_at);

create table if not exists export_events (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  session_id text,
  format text not null check (format in ('csv', 'xlsx', 'google_sheets')),
  receipt_count integer not null default 0,
  success boolean not null,
  error_message text,
  created_at timestamptz not null default now()
);

create index if not exists export_events_email_idx on export_events (email);
create index if not exists export_events_created_at_idx on export_events (created_at);

create table if not exists export_sessions (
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

create index if not exists export_sessions_email_idx on export_sessions (email);
create index if not exists export_sessions_expires_at_idx on export_sessions (expires_at);

create table if not exists rate_limits (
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

create index if not exists rate_limits_lookup_idx on rate_limits (key, scope, action, window_end);

grant usage on schema public to service_role;
grant select, insert, update, delete on table leads to service_role;
grant select, insert, update, delete on table ocr_jobs to service_role;
grant select, insert, update, delete on table export_events to service_role;
grant select, insert, update, delete on table export_sessions to service_role;
grant select, insert, update, delete on table rate_limits to service_role;
