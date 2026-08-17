import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { getPublicOcrGateStatus, publicOcrGateError } from "@/lib/config/public-ocr-gate";
import { normalizeExtractionToReceiptRow } from "@/lib/ocr/normalize";
import { getReceiptExtractionProvider } from "@/lib/ocr/provider";
import { OcrProviderError } from "@/lib/ocr/types";
import { enforceRateLimit, getClientIp, rateLimitError } from "@/lib/rate-limit/limits";
import { validateReceiptFiles } from "@/lib/validation/files";
import type { ReceiptRow } from "@/types/receipt";

export async function POST(request: Request) {
  const gate = getPublicOcrGateStatus();
  if (!gate.allowed) {
    return publicOcrGateError();
  }

  const formData = await request.formData();
  const sessionId = String(formData.get("sessionId") || randomUUID());
  const files = formData.getAll("files").filter((item): item is File => item instanceof File);

  if (!files.length) {
    return NextResponse.json(
      { error: { code: "unsupported_file_type", message: "Upload at least one receipt image or PDF." } },
      { status: 400 },
    );
  }

  const validation = validateReceiptFiles(files);
  const provider = getReceiptExtractionProvider();
  const clientIp = getClientIp(request);

  if (validation.rejectedFiles.length > 0) {
    const firstRejection = validation.rejectedFiles[0];
    return NextResponse.json(
      { error: { code: firstRejection.code, message: firstRejection.message } },
      { status: firstRejection.code === "too_many_files" ? 413 : 400 },
    );
  }

  const uploadLimit = await enforcePublicOcrRateLimit({ key: clientIp, scope: "ip", action: "upload", cost: validation.acceptedFiles.length });
  if (uploadLimit.unavailable) {
    return publicOcrGateError();
  }

  if (!uploadLimit.allowed) {
    return rateLimitError("Too many uploads from this connection. Try again later.");
  }

  const ocrLimit = await enforcePublicOcrRateLimit({ key: clientIp, scope: "ip", action: "ocr", cost: validation.acceptedFiles.length });
  if (ocrLimit.unavailable) {
    return publicOcrGateError();
  }

  if (!ocrLimit.allowed) {
    return rateLimitError("OCR limit reached for this connection. Try again later.");
  }

  const rows: ReceiptRow[] = [];

  for (const [index, file] of validation.acceptedFiles.entries()) {
    const id = `${sessionId}-${index + 1}`;

    try {
      const result = await provider.extractReceipt({
        id,
        file,
        filename: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        sessionId,
      });

      rows.push(normalizeExtractionToReceiptRow(result, { id, sourceFilename: file.name }));
    } catch (error) {
      const message = providerFailureMessage(provider.name, error);
      logOcrProviderFailure(provider.name, error);

      rows.push({
        id,
        sourceFilename: file.name,
        merchant: file.name.replace(/\.[^.]+$/, "").slice(0, 40) || "Uploaded receipt",
        date: "",
        category: "Other",
        total: null,
        tax: null,
        currency: "USD",
        notes: "",
        status: "failed",
        warnings: [message],
      });
    }
  }

  return NextResponse.json({
    sessionId,
    rows,
    provider: provider.name,
    jobs: rows.map((row) => ({
      id: row.id,
      sourceFilename: row.sourceFilename,
      status: row.status === "processing" ? "failed" : row.status,
      warnings: row.warnings,
    })),
  });
}

async function enforcePublicOcrRateLimit(input: Parameters<typeof enforceRateLimit>[0]) {
  try {
    return { ...(await enforceRateLimit(input)), unavailable: false };
  } catch {
    return {
      allowed: false,
      limit: 0,
      remaining: 0,
      resetAt: new Date().toISOString(),
      unavailable: true,
    };
  }
}

function logOcrProviderFailure(providerName: string, error: unknown) {
  if (error instanceof OcrProviderError) {
    console.error("receiptflow_ocr_provider_failed", {
      provider: providerName,
      code: error.code,
      message: error.message,
    });
    return;
  }

  console.error("receiptflow_ocr_provider_failed", {
    provider: providerName,
    code: "unknown",
    message: error instanceof Error ? error.message : "Unknown OCR provider error.",
  });
}

function providerFailureMessage(providerName: string, error: unknown) {
  if (providerName === "openai") {
    if (error instanceof OcrProviderError && error.code === "ocr_not_configured") {
      return "OpenAI OCR is not configured. You can still enter this receipt manually.";
    }

    if (error instanceof OcrProviderError) {
      return `Receipt extraction failed: ${sanitizeProviderErrorMessage(error.message)} You can still enter this receipt manually.`;
    }

    return "Receipt extraction failed. You can still enter this receipt manually.";
  }

  return error instanceof OcrProviderError ? error.message : "Mock OCR failed. You can still enter this receipt manually.";
}

function sanitizeProviderErrorMessage(message: string) {
  return message.replace(/sk-[A-Za-z0-9_*.-]+/g, "[redacted_api_key]").slice(0, 240);
}
