const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";

async function main() {
  const formData = new FormData();
  formData.append("sessionId", "qa-production-gate");
  formData.append("files", new File([Buffer.from("not-a-real-receipt")], "gate-check.jpg", { type: "image/jpeg" }));

  const response = await fetch(`${baseUrl}/api/ocr/extract`, {
    method: "POST",
    body: formData,
  });
  const payload = await response.json();

  if (response.status !== 503 || payload?.error?.code !== "public_ocr_not_configured") {
    throw new Error(`Expected public OCR gate to return 503 public_ocr_not_configured, got ${response.status} ${JSON.stringify(payload)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
