const fs = require("fs");
const path = require("path");

const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";
const reportsDir = path.join(__dirname, "reports");
const payload = {
  email: `export-qa-${Date.now()}@example.com`,
  rows: [
    {
      date: "2026-07-28",
      merchant: "QA Merchant",
      category: "Meals",
      total: 42.5,
      tax: 3.12,
      currency: "USD",
      notes: "client lunch",
      sourceFilename: "qa-receipt.jpg",
    },
  ],
};

async function postExport(route) {
  const response = await fetch(`${baseUrl}/api/export/${route}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`${route} export failed with ${response.status}: ${text}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (quoted) {
      if (char === '"' && next === '"') {
        cell += '"';
        index += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell.replace(/\r$/, ""));
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell.replace(/\r$/, ""));
    rows.push(row);
  }

  return rows;
}

function unzipStoredEntries(buffer) {
  const entries = new Map();
  let offset = 0;

  while (offset < buffer.length - 4 && buffer.readUInt32LE(offset) === 0x04034b50) {
    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const filenameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    const contentStart = nameStart + filenameLength + extraLength;
    const name = buffer.slice(nameStart, nameStart + filenameLength).toString("utf8");
    if (compressionMethod !== 0) {
      throw new Error(`Unsupported compressed XLSX entry: ${name}`);
    }
    entries.set(name, buffer.slice(contentStart, contentStart + compressedSize).toString("utf8"));
    offset = contentStart + compressedSize;
  }

  return entries;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function main() {
  fs.mkdirSync(reportsDir, { recursive: true });

  const csvBuffer = await postExport("csv");
  const csvPath = path.join(reportsDir, "receiptflow-export-qa.csv");
  fs.writeFileSync(csvPath, csvBuffer);
  const csvRows = parseCsv(csvBuffer.toString("utf8"));

  assert(csvRows[0].join("|") === "Date|Merchant|Category|Total|Tax|Currency|Notes|Source filename", "CSV header mismatch");
  assert(csvRows[1][1] === "QA Merchant", "CSV merchant mismatch");
  assert(csvRows[1][3] === "42.5", "CSV total mismatch");

  const xlsxBuffer = await postExport("xlsx");
  const xlsxPath = path.join(reportsDir, "receiptflow-export-qa.xlsx");
  fs.writeFileSync(xlsxPath, xlsxBuffer);
  assert(xlsxBuffer.slice(0, 2).toString("utf8") === "PK", "XLSX is not a ZIP package");

  const entries = unzipStoredEntries(xlsxBuffer);
  const workbook = entries.get("xl/workbook.xml") || "";
  const sheet = entries.get("xl/worksheets/sheet1.xml") || "";

  assert(workbook.includes('name="Receipts"'), "XLSX workbook missing Receipts sheet");
  assert(sheet.includes("QA Merchant"), "XLSX sheet missing merchant");
  assert(sheet.includes("<v>42.5</v>"), "XLSX sheet missing numeric total");

  console.log(JSON.stringify({ ok: true, files: [csvPath, xlsxPath], rowsVerified: payload.rows.length }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
