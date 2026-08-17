const baseUrl = process.env.RECEIPTFLOW_BASE_URL || "http://127.0.0.1:3000";

async function main() {
  const formData = new FormData();
  formData.append("sessionId", "qa-production-gate");
  formData.append("files", new File([Buffer.from("not-a-real-receipt")], "gate-check.jpg", { type: "image/jpeg" }));

  const response = await fetch(`${baseUrl}/api/ocr/extract`, {
    method: "POST",
    body: formData,
    redirect: "manual",
  });
  const contentType = response.headers.get("content-type") || "";
  const location = response.headers.get("location") || "";

  if (response.status >= 300 && response.status < 400 && location.includes("vercel.com/sso-api")) {
    throw new Error(`Production OCR endpoint is protected by Vercel SSO/deployment protection: ${response.status} ${location}`);
  }

  if (!contentType.includes("application/json")) {
    const body = await response.text();
    throw new Error(`Expected JSON from production OCR endpoint, got ${response.status} ${contentType}: ${body.slice(0, 160)}`);
  }

  const payload = await response.json();

  if (response.status === 503 && payload?.error?.code === "public_ocr_not_configured") {
    console.log(JSON.stringify({ ok: true, mode: "closed", code: payload.error.code }, null, 2));
    return;
  }

  if (response.ok && payload?.provider === "openai") {
    console.log(JSON.stringify({ ok: true, mode: "openai", rowStatus: payload.rows?.[0]?.status ?? null }, null, 2));
    return;
  }

  throw new Error(`Expected public OCR to be safely closed or OpenAI-backed, got ${response.status} ${JSON.stringify(payload)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
