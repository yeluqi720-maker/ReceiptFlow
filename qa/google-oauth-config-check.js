const { loadLocalEnv } = require("./load-env");

loadLocalEnv();

const requiredEnv = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_REDIRECT_URI", "EXPORT_SESSION_SECRET"];

function main() {
  const missing = requiredEnv.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing Google OAuth env: ${missing.join(", ")}`);
  }

  const redirectUri = new URL(process.env.GOOGLE_REDIRECT_URI);
  if (!redirectUri.pathname.endsWith("/api/google/oauth/callback")) {
    throw new Error("GOOGLE_REDIRECT_URI must point to /api/google/oauth/callback.");
  }

  console.log(JSON.stringify({ ok: true, redirectUri: redirectUri.toString(), scope: "https://www.googleapis.com/auth/spreadsheets" }, null, 2));
}

main();
