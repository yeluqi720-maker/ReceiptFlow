const fs = require("fs");
const path = require("path");
let chromium;

try {
  ({ chromium } = require("playwright"));
} catch (error) {
  console.error("Missing QA dependency: playwright. Install with `pnpm.cmd add -D playwright` and rerun this script.");
  throw error;
}

const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";

function attachConsoleErrorCheck(page, label, ignoredPatterns = []) {
  const errors = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      const text = message.text();
      if (!ignoredPatterns.some((pattern) => pattern.test(text))) {
        errors.push(`${label} console.error: ${text}`);
      }
    }
  });

  page.on("pageerror", (error) => {
    errors.push(`${label} pageerror: ${error.message}`);
  });

  return () => {
    if (errors.length > 0) {
      throw new Error(`Browser console errors found:\n${errors.join("\n")}`);
    }
  };
}

async function main() {
  const outDir = __dirname;
  const browser = await chromium.launch({ headless: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
  const assertNoDesktopConsoleErrors = attachConsoleErrorCheck(desktop, "desktop", [/hydrated but some attributes/]);
  await desktop.goto(baseUrl, { waitUntil: "networkidle", timeout: 60000 });
  await desktop.screenshot({ path: path.join(outDir, "implementation-demo2.png"), fullPage: false });
  assertNoDesktopConsoleErrors();
  await desktop.close();

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const assertNoMobileConsoleErrors = attachConsoleErrorCheck(mobile, "mobile", [/hydrated but some attributes/]);
  await mobile.goto(baseUrl, { waitUntil: "networkidle", timeout: 60000 });
  await mobile.screenshot({ path: path.join(outDir, "implementation-mobile.png"), fullPage: true });
  assertNoMobileConsoleErrors();
  await mobile.close();

  await browser.close();
}

if (!fs.existsSync(__dirname)) {
  fs.mkdirSync(__dirname, { recursive: true });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
