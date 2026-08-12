import type { ReceiptExtractionProvider } from "@/lib/ocr/provider";
import { OcrProviderError, type OcrConfidence, type ReceiptExtractionResult, type ReceiptFileInput } from "@/lib/ocr/types";

type OpenAIReceiptConfig = {
  apiKey: string;
  model: string;
};

type OpenAIResponsePayload = {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
  error?: {
    message?: string;
  };
};

type OpenAIReceiptJson = {
  merchant: string | null;
  date: string | null;
  total: number | null;
  tax: number | null;
  currency: string | null;
  category: string | null;
  notes: string | null;
  confidence: OcrConfidence;
  warnings: string[];
};

const RECEIPT_EXTRACTION_PROMPT = `You are extracting expense data from a US receipt or invoice for spreadsheet export.
Return strict JSON matching the provided schema.
Do not include prose.
If a field is unreadable or missing, return null and add a warning.
Normalize date to YYYY-MM-DD.
Use USD if the receipt appears US-based and currency is not shown.
Choose one category from the allowed category list.
Never invent a total, tax, merchant, or date.`;

const RECEIPT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["merchant", "date", "total", "tax", "currency", "category", "notes", "confidence", "warnings"],
  properties: {
    merchant: { type: ["string", "null"] },
    date: { type: ["string", "null"] },
    total: { type: ["number", "null"] },
    tax: { type: ["number", "null"] },
    currency: { type: ["string", "null"] },
    category: {
      type: ["string", "null"],
      enum: [
        "Meals",
        "Travel",
        "Office Supplies",
        "Software",
        "Fuel",
        "Utilities",
        "Rent",
        "Professional Services",
        "Advertising",
        "Other",
        null,
      ],
    },
    notes: { type: ["string", "null"] },
    confidence: {
      type: "object",
      additionalProperties: false,
      properties: {
        merchant: { type: "number", minimum: 0, maximum: 1 },
        date: { type: "number", minimum: 0, maximum: 1 },
        total: { type: "number", minimum: 0, maximum: 1 },
        tax: { type: "number", minimum: 0, maximum: 1 },
        currency: { type: "number", minimum: 0, maximum: 1 },
        category: { type: "number", minimum: 0, maximum: 1 },
      },
    },
    warnings: {
      type: "array",
      items: { type: "string" },
    },
  },
} as const;

export const openAIReceiptExtractionProvider: ReceiptExtractionProvider = {
  name: "openai",
  async extractReceipt(input) {
    const startedAt = Date.now();
    const config = getOpenAIReceiptConfig();
    const content = await buildReceiptContent(input);

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: config.model,
        input: [
          {
            role: "user",
            content,
          },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "receipt_extraction",
            strict: true,
            schema: RECEIPT_SCHEMA,
          },
        },
      }),
    });

    const payload = (await response.json()) as OpenAIResponsePayload;

    if (!response.ok) {
      throw new OcrProviderError("ocr_provider_error", payload.error?.message ?? "OpenAI OCR request failed.");
    }

    const parsed = parseStructuredReceiptPayload(payload);

    return {
      ...normalizeOpenAIReceiptJson(parsed),
      provider: "openai",
      durationMs: Date.now() - startedAt,
      sourceFilename: input.filename,
    };
  },
};

export function getOpenAIReceiptConfig(): OpenAIReceiptConfig {
  assertServerOnly();

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_RECEIPT_MODEL;

  if (!apiKey) {
    throw new OcrProviderError("ocr_not_configured", "OpenAI OCR is not configured.");
  }

  if (!model) {
    throw new OcrProviderError("ocr_not_configured", "OpenAI receipt model is not configured.");
  }

  return { apiKey, model };
}

async function buildReceiptContent(input: ReceiptFileInput) {
  const dataUrl = await fileToDataUrl(input.file, input.mimeType);
  const textInstruction = { type: "input_text", text: RECEIPT_EXTRACTION_PROMPT };

  if (input.mimeType === "application/pdf") {
    return [
      textInstruction,
      {
        type: "input_file",
        filename: input.filename,
        file_data: dataUrl,
      },
    ];
  }

  return [
    textInstruction,
    {
      type: "input_image",
      image_url: dataUrl,
    },
  ];
}

async function fileToDataUrl(file: File | Blob, mimeType: string) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${mimeType || "application/octet-stream"};base64,${buffer.toString("base64")}`;
}

function parseStructuredReceiptPayload(payload: OpenAIResponsePayload): OpenAIReceiptJson {
  const outputText =
    payload.output_text ??
    payload.output
      ?.flatMap((item) => item.content ?? [])
      .find((content) => content.type === "output_text" && typeof content.text === "string")?.text;

  if (!outputText) {
    throw new OcrProviderError("ocr_provider_error", "OpenAI OCR returned no structured receipt output.");
  }

  try {
    return JSON.parse(outputText) as OpenAIReceiptJson;
  } catch {
    throw new OcrProviderError("ocr_provider_error", "OpenAI OCR returned invalid structured receipt output.");
  }
}

function normalizeOpenAIReceiptJson(parsed: OpenAIReceiptJson): ReceiptExtractionResult {
  const warnings = Array.isArray(parsed.warnings) ? parsed.warnings.filter(Boolean) : [];

  return {
    merchant: nullableString(parsed.merchant),
    date: nullableString(parsed.date),
    total: nullableNumber(parsed.total),
    tax: nullableNumber(parsed.tax),
    currency: nullableString(parsed.currency),
    category: nullableString(parsed.category) ?? "Other",
    notes: nullableString(parsed.notes),
    confidence: normalizeConfidence(parsed.confidence),
    warnings,
    status: inferOpenAIStatus(parsed, warnings),
  };
}

function normalizeConfidence(confidence: OcrConfidence | null | undefined): OcrConfidence {
  if (!confidence) return {};

  return Object.fromEntries(
    Object.entries(confidence)
      .filter(([, value]) => typeof value === "number")
      .map(([key, value]) => [key, Math.max(0, Math.min(1, value as number))]),
  ) as OcrConfidence;
}

function inferOpenAIStatus(parsed: OpenAIReceiptJson, warnings: string[]): ReceiptExtractionResult["status"] {
  if (warnings.length > 0 || parsed.total === null || parsed.date === null) {
    return "needs_review";
  }

  return "ready";
}

function nullableString(value: string | null | undefined) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length ? trimmed : null;
}

function nullableNumber(value: number | null | undefined) {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new OcrProviderError("ocr_provider_error", "OCR providers can only run on the server.");
  }
}
