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

async function expectOk(condition, label) {
  if (!condition) {
    throw new Error(`Expected: ${label}`);
  }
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

function inputByValue(page, value) {
  return page.locator(`input[value="${value}"]`);
}

async function verifyExportRoutes() {
  const payload = {
    email: "founder@example.com",
    rows: [
      {
        date: "2026-07-28",
        merchant: "QA Merchant",
        category: "Meals",
        total: 42.5,
        tax: 3.12,
        currency: "USD",
        notes: "",
        sourceFilename: "qa-receipt.jpg",
      },
    ],
  };

  const csv = await fetch(`${baseUrl}/api/export/csv`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const csvText = await csv.text();
  await expectOk(csv.ok, "CSV export route returns 200");
  await expectOk(csv.headers.get("content-disposition")?.includes(".csv"), "CSV content disposition has filename");
  await expectOk(csvText.startsWith("Date,Merchant,Category,Total,Tax,Currency,Notes,Source filename"), "CSV header row");

  const xlsx = await fetch(`${baseUrl}/api/export/xlsx`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const xlsxBytes = Buffer.from(await xlsx.arrayBuffer());
  await expectOk(xlsx.ok, "XLSX export route returns 200");
  await expectOk(xlsx.headers.get("content-disposition")?.includes(".xlsx"), "XLSX content disposition has filename");
  await expectOk(xlsxBytes.slice(0, 2).toString("utf8") === "PK", "XLSX response is a ZIP package");
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
  const assertNoConsoleErrors = attachConsoleErrorCheck(page, [/status of 503 \(Service Unavailable\)/]);

  await page.route("**/api/leads", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ leadId: "smoke-lead-id", exportUnlocked: true }),
    });
  });

  await page.route("**/api/export/session", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ exportSessionId: "smoke-export-session-id", expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() }),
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
  await expectVisible(inputByValue(page, "Home Depot"), "sample row");

  await inputByValue(page, "Home Depot").fill("QA Hardware");
  await expectVisible(inputByValue(page, "QA Hardware"), "edited merchant");

  await page.getByRole("button", { name: "Sheets" }).click();
  await expectVisible(page.getByText("Sheets").last(), "Sheets selected");

  await page.getByRole("button", { name: /Send export link/i }).click();
  await expectVisible(page.getByRole("heading", { name: /Export your Sheets file/i }), "email modal");

  await page.getByPlaceholder("you@company.com").fill("bad-email");
  await page.getByRole("button", { name: /Unlock export/i }).click();
  await expectVisible(page.getByText(/Enter a valid email/i), "invalid email notice");

  await page.getByPlaceholder("you@company.com").fill("founder@example.com");
  await page.getByRole("button", { name: /Unlock export/i }).click();
  await expectVisible(page.getByText(/Google OAuth is not configured on the server/i), "Google fallback notice");
  assertNoConsoleErrors();

  await browser.close();
  await verifyExportRoutes();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
