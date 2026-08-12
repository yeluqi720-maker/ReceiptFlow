let chromium;

try {
  ({ chromium } = require("playwright"));
} catch (error) {
  console.error("Missing QA dependency: playwright. Install with `pnpm.cmd add -D playwright` and rerun this script.");
  throw error;
}

const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";

async function expectVisible(locator, label) {
  try {
    await locator.waitFor({ state: "visible", timeout: 10000 });
  } catch {
    throw new Error(`Expected visible: ${label}`);
  }
}

function inputByValue(page, value) {
  return page.locator(`input[value="${value}"]`);
}

function attachConsoleErrorCheck(page, ignoredPatterns = []) {
  const errors = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();
      if (!ignoredPatterns.some((pattern) => pattern.test(text))) {
        errors.push(`console.error: ${text}`);
      }
    }
  });

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });

  return () => {
    if (errors.length > 0) {
      throw new Error(`Browser console errors found:\n${errors.join("\n")}`);
    }
  };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
  const assertNoConsoleErrors = attachConsoleErrorCheck(page, [/status of 503 \(Service Unavailable\)/]);
  await page.route("**/api/leads", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ leadId: "qa-lead-id", exportUnlocked: true }),
    });
  });
  await page.route("**/api/export/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ exportSessionId: "qa-export-session-id", expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() }),
    });
  });
  await page.route("**/api/google/oauth/start**", async (route) => {
    await route.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ error: { code: "google_oauth_not_configured", message: "Google OAuth is not configured on the server." } }),
    });
  });
  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 60000 });

  await expectVisible(page.getByRole("heading", { name: /Clean up tax-season receipts/i }), "homepage heading");
  await page.getByRole("button", { name: /View output/i }).click();
  await expectVisible(inputByValue(page, "Home Depot"), "sample Home Depot row");

  await page.getByRole("button", { name: "Excel" }).click();
  await expectVisible(page.getByText("Excel").last(), "Excel format metric");
  await page.getByRole("button", { name: "Sheets" }).click();
  await expectVisible(page.getByText("Sheets").last(), "Sheets format metric");

  await page.getByRole("button", { name: /Send export link/i }).click();
  await expectVisible(page.getByRole("heading", { name: /Export your Sheets file/i }), "email modal");
  await page.getByPlaceholder("you@company.com").fill("not-an-email");
  await page.getByRole("button", { name: /Unlock export/i }).click();
  await expectVisible(page.getByText(/Enter a valid email to unlock the export/i), "invalid email warning");

  await page.getByPlaceholder("you@company.com").fill("founder@example.com");
  await page.getByRole("button", { name: /Unlock export/i }).click();
  await expectVisible(page.getByText(/Google OAuth is not configured on the server/i), "google oauth fallback notice");
  assertNoConsoleErrors();

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
