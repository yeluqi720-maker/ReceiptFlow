const path = require("path");
const { chromium } = require("playwright");

async function main() {
  const root = __dirname;
  const htmlPath = path.join(root, "receiptflow-ui-variants.html");
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1024 }, deviceScaleFactor: 1 });
  await page.goto(`file://${htmlPath.replace(/\\/g, "/")}`);

  for (let i = 1; i <= 5; i += 1) {
    const section = page.locator(`#variant-${i}`);
    await section.screenshot({ path: path.join(root, `receiptflow-demo-${i}.png`) });
  }

  await browser.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
