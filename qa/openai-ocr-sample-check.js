const fs = require("fs");
const path = require("path");
const { loadLocalEnv } = require("./load-env");

loadLocalEnv();

const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";
const samplesDir = process.env.RECEIPTFLOW_RECEIPT_SAMPLES_DIR || path.join(__dirname, "receipt-samples");
const expectedPath = path.join(samplesDir, "expected.json");
const allowedExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

function requireEnv() {
  const missing = ["OPENAI_API_KEY", "OPENAI_RECEIPT_MODEL"].filter((name) => !process.env[name]);
  if (missing.length) {
    throw new Error(`Missing OpenAI OCR env: ${missing.join(", ")}`);
  }
}

function loadExpected() {
  if (!fs.existsSync(expectedPath)) return {};
  return JSON.parse(fs.readFileSync(expectedPath, "utf8"));
}

function mimeType(filename) {
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return "image/jpeg";
}

function matches(actual, expected) {
  if (expected === undefined || expected === null || expected === "") return null;
  if (typeof expected === "number") return Math.abs(Number(actual) - expected) < 0.01;
  return String(actual || "").trim().toLowerCase() === String(expected).trim().toLowerCase();
}

async function extractSample(filePath) {
  const filename = path.basename(filePath);
  const formData = new FormData();
  formData.append("sessionId", `openai-sample-${Date.now()}`);
  formData.append("files", new File([fs.readFileSync(filePath)], filename, { type: mimeType(filename) }));

  const response = await fetch(`${baseUrl}/api/ocr/extract`, {
    method: "POST",
    body: formData,
  });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(`${filename} failed with ${response.status}: ${payload?.error?.code || "unknown_error"}`);
  }
  return payload.rows?.[0];
}

async function main() {
  requireEnv();
  if (!fs.existsSync(samplesDir)) {
    throw new Error(`Missing sample directory: ${samplesDir}`);
  }

  const files = fs
    .readdirSync(samplesDir)
    .filter((name) => allowedExtensions.has(path.extname(name).toLowerCase()))
    .map((name) => path.join(samplesDir, name));

  if (files.length < 30) {
    throw new Error(`Need at least 30 receipt samples, found ${files.length} in ${samplesDir}`);
  }

  const expected = loadExpected();
  const summary = {
    sampleCount: files.length,
    ready: 0,
    needsReview: 0,
    failed: 0,
    fieldsCompared: 0,
    fieldsCorrect: 0,
    byField: {},
  };

  for (const filePath of files) {
    const filename = path.basename(filePath);
    const row = await extractSample(filePath);
    if (!row || row.status === "failed") summary.failed += 1;
    else if (row.status === "needs_review") summary.needsReview += 1;
    else summary.ready += 1;

    const expectedRow = expected[filename];
    if (!expectedRow || !row) continue;

    for (const field of ["merchant", "date", "total", "tax", "category"]) {
      const matched = matches(row[field], expectedRow[field]);
      if (matched === null) continue;
      summary.fieldsCompared += 1;
      summary.byField[field] ||= { compared: 0, correct: 0 };
      summary.byField[field].compared += 1;
      if (matched) {
        summary.fieldsCorrect += 1;
        summary.byField[field].correct += 1;
      }
    }
  }

  console.log(JSON.stringify(summary, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
