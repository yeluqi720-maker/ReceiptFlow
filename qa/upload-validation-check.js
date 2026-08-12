const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";

async function postFiles(files) {
  const formData = new FormData();
  formData.append("sessionId", `upload-validation-${Date.now()}`);
  for (const file of files) {
    formData.append("files", file);
  }

  const response = await fetch(`${baseUrl}/api/ocr/extract`, {
    method: "POST",
    body: formData,
  });
  const payload = await response.json();
  return { response, payload };
}

async function expectError(label, files, code) {
  const { response, payload } = await postFiles(files);
  if (response.ok || payload?.error?.code !== code) {
    throw new Error(`${label}: expected ${code}, got ${response.status} ${payload?.error?.code || "ok"}`);
  }
}

async function expectSuccess(label, files) {
  const { response, payload } = await postFiles(files);
  if (!response.ok || !Array.isArray(payload.rows) || payload.rows.length !== files.length) {
    throw new Error(`${label}: expected OCR rows, got ${response.status} ${payload?.error?.code || "no_rows"}`);
  }
}

function file(name, type, bytes) {
  return new File([Buffer.alloc(bytes, 1)], name, { type });
}

async function main() {
  await expectSuccess("valid jpg", [file("valid-receipt.jpg", "image/jpeg", 128)]);
  await expectError("unsupported type", [file("notes.txt", "text/plain", 32)], "unsupported_file_type");
  await expectError("empty file", [file("empty.jpg", "image/jpeg", 0)], "empty_file");
  await expectError("large file", [file("large.jpg", "image/jpeg", 10 * 1024 * 1024 + 1)], "file_too_large");
  await expectError(
    "too many files",
    Array.from({ length: 11 }, (_, index) => file(`receipt-${index}.jpg`, "image/jpeg", 16)),
    "too_many_files",
  );

  console.log(JSON.stringify({ ok: true, cases: ["valid jpg", "unsupported type", "empty file", "large file", "too many files"] }, null, 2));
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
