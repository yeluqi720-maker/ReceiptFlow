const fs = require("fs");
const path = require("path");
const { loadLocalEnv } = require("./load-env");

loadLocalEnv();

const requiredProductionEnv = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_STORAGE_BUCKET",
  "CLEANUP_SECRET",
  "CRON_SECRET",
  "TEMP_FILE_RETENTION_HOURS",
  "OCR_PROVIDER",
  "OPENAI_API_KEY",
  "OPENAI_RECEIPT_MODEL",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REDIRECT_URI",
  "EXPORT_SESSION_SECRET",
];

function main() {
  const missing = requiredProductionEnv.filter((name) => !process.env[name]);
  const warnings = [];

  if (process.env.OCR_PROVIDER && process.env.OCR_PROVIDER !== "openai") {
    warnings.push("OCR_PROVIDER must be openai for public production OCR.");
  }

  if (process.env.OPENAI_RECEIPT_MODEL === "configure-a-vision-capable-model-before-production") {
    warnings.push("OPENAI_RECEIPT_MODEL is still the placeholder value.");
  }

  if (process.env.GOOGLE_REDIRECT_URI) {
    const redirect = new URL(process.env.GOOGLE_REDIRECT_URI);
    if (!redirect.pathname.endsWith("/api/google/oauth/callback")) {
      warnings.push("GOOGLE_REDIRECT_URI must end with /api/google/oauth/callback.");
    }
  }

  const vercelConfigPath = path.join(process.cwd(), "vercel.json");
  if (!fs.existsSync(vercelConfigPath)) {
    warnings.push("vercel.json is missing; cleanup cron is not configured in the repo.");
  } else {
    const vercelConfig = JSON.parse(fs.readFileSync(vercelConfigPath, "utf8"));
    const cleanupCron = Array.isArray(vercelConfig.crons)
      ? vercelConfig.crons.find((cron) => cron.path === "/api/cleanup/temp")
      : null;
    if (!cleanupCron?.schedule) {
      warnings.push("vercel.json must include a scheduled cron for /api/cleanup/temp.");
    }
  }

  if (process.env.TEMP_FILE_RETENTION_HOURS) {
    const retentionHours = Number(process.env.TEMP_FILE_RETENTION_HOURS);
    if (!Number.isFinite(retentionHours) || retentionHours <= 0) {
      warnings.push("TEMP_FILE_RETENTION_HOURS must be a positive number.");
    }
  }

  const summary = {
    ok: missing.length === 0 && warnings.length === 0,
    missing,
    warnings,
    checked: requiredProductionEnv.length,
  };

  console.log(JSON.stringify(summary, null, 2));

  if (!summary.ok) {
    process.exit(1);
  }
}

main();
