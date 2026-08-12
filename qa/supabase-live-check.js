const crypto = require("crypto");

const { loadLocalEnv } = require("./load-env");

loadLocalEnv();

const requiredEnv = ["SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_STORAGE_BUCKET", "CLEANUP_SECRET"];

function requireEnv() {
  const missing = requiredEnv.filter((name) => !process.env[name]);
  if (!(process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL)) {
    missing.unshift("SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL");
  }
  if (missing.length) {
    throw new Error(`Missing Supabase live env: ${missing.join(", ")}`);
  }
}

function supabaseUrl() {
  return (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL).replace(/\/$/, "");
}

async function supabaseRest(path, options = {}) {
  const url = `${supabaseUrl()}/rest/v1/${path.replace(/^\/+/, "")}`;
  const headers = new Headers(options.headers);
  headers.set("apikey", process.env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    throw new Error(`Supabase ${path} failed with ${response.status}: ${await response.text()}`);
  }
  if (response.status === 204) return null;
  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

async function supabaseStorage(path, options = {}) {
  const url = `${supabaseUrl()}/storage/v1${path}`;
  const headers = new Headers(options.headers);
  headers.set("apikey", process.env.SUPABASE_SERVICE_ROLE_KEY);
  headers.set("Authorization", `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`);

  const response = await fetch(url, { ...options, headers });
  if (!response.ok) {
    throw new Error(`Supabase storage ${path} failed with ${response.status}: ${await response.text()}`);
  }
  return response;
}

async function main() {
  requireEnv();

  const now = new Date();
  const sessionId = `qa-${crypto.randomUUID()}`;
  const email = `qa+${Date.now()}@example.com`;

  const leads = await supabaseRest("leads?select=id", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      email,
      export_format: "csv",
      receipt_count: 1,
      session_id: sessionId,
      referrer: "qa/supabase-live-check.js",
    }),
  });
  const leadId = leads?.[0]?.id;
  if (!leadId) throw new Error("Lead insert did not return id.");

  const sessions = await supabaseRest("export_sessions?select=id,expires_at", {
    method: "POST",
    headers: { Prefer: "return=representation" },
    body: JSON.stringify({
      email,
      lead_id: leadId,
      session_id: sessionId,
      export_format: "google_sheets",
      payload: [
        {
          date: "2026-07-29",
          merchant: "QA Merchant",
          category: "Other",
          total: 1,
          tax: 0,
          currency: "USD",
          notes: "",
          sourceFilename: "qa-receipt.jpg",
        },
      ],
      expires_at: new Date(now.getTime() + 30 * 60 * 1000).toISOString(),
    }),
  });
  if (!sessions?.[0]?.id) throw new Error("Export session insert did not return id.");

  const windowStart = new Date(Math.floor(now.getTime() / 3600000) * 3600000);
  await supabaseRest("rate_limits", {
    method: "POST",
    body: JSON.stringify({
      key: `qa-${crypto.randomUUID()}`,
      scope: "ip",
      action: "ocr",
      count: 1,
      window_start: windowStart.toISOString(),
      window_end: new Date(windowStart.getTime() + 3600000).toISOString(),
    }),
  });

  const path = `tmp/qa/${sessionId}/cleanup-check.txt`;
  await supabaseStorage(`/object/${process.env.SUPABASE_STORAGE_BUCKET}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain",
      "x-upsert": "true",
    },
    body: "cleanup check",
  });

  console.log(JSON.stringify({ ok: true, leadId, exportSessionId: sessions[0].id, temporaryObjectPath: path }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
