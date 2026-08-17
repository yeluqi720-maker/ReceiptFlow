import type { ReceiptExtractionProvider } from "@/lib/ocr/provider";
import { OcrProviderError, type OcrConfidence, type ReceiptExtractionResult, type ReceiptFileInput } from "@/lib/ocr/types";

type OpenAIReceiptConfig = {
  apiKey: string;
  model: string;
  baseUrl: string;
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
    code?: string;
  };
  message?: string;
  msg?: string;
  choices?: Array<{
    message?: {
      content?: string | Array<{ type?: string; text?: string }>;
    };
    text?: string;
  }>;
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
Choose one category from this allowed category list only: Meals, Travel, Office Supplies, Software, Fuel, Utilities, Rent, Professional Services, Advertising, Other.
Never invent a total, tax, merchant, or date.`;

const ALLOWED_CATEGORIES = [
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
] as const;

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
      required: ["merchant", "date", "total", "tax", "currency", "category"],
      properties: {
        merchant: { type: ["number", "null"] },
        date: { type: ["number", "null"] },
        total: { type: ["number", "null"] },
        tax: { type: ["number", "null"] },
        currency: { type: ["number", "null"] },
        category: { type: ["number", "null"] },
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
    const payload = await requestReceiptExtraction(config, input);

    const parsed = parseStructuredReceiptPayload(payload);

    return {
      ...normalizeOpenAIReceiptJson(parsed),
      provider: "openai",
      durationMs: Date.now() - startedAt,
      sourceFilename: input.filename,
    };
  },
};

async function requestReceiptExtraction(config: OpenAIReceiptConfig, input: ReceiptFileInput) {
  if (process.env.OPENAI_OCR_API === "chat" || isLikelyChatOnlyModel(config.model)) {
    return requestChatCompletionsReceiptExtraction(config, input);
  }

  try {
    return await requestResponsesReceiptExtraction(config, input);
  } catch (error) {
    if (error instanceof OcrProviderError) {
      return requestChatCompletionsReceiptExtraction(config, input);
    }
    throw error;
  }
}

async function requestResponsesReceiptExtraction(config: OpenAIReceiptConfig, input: ReceiptFileInput) {
  const content = await buildResponsesReceiptContent(input);

  const response = await fetch(`${config.baseUrl}/responses`, {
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

  const rawPayload = await response.text();
  const payload = parseOpenAIResponsePayload(rawPayload);

  if (!response.ok) {
    throw new OcrProviderError("ocr_provider_error", openAIErrorMessage(response.status, payload, rawPayload));
  }

  return payload;
}

async function requestChatCompletionsReceiptExtraction(config: OpenAIReceiptConfig, input: ReceiptFileInput) {
  const content = await buildChatReceiptContent(input);

  const response = await fetch(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        {
          role: "user",
          content,
        },
      ],
      response_format: { type: "json_object" },
    }),
  });

  const rawPayload = await response.text();
  const payload = parseOpenAIResponsePayload(rawPayload);

  if (!response.ok) {
    throw new OcrProviderError("ocr_provider_error", openAIErrorMessage(response.status, payload, rawPayload));
  }

  return payload;
}

export function getOpenAIReceiptConfig(): OpenAIReceiptConfig {
  assertServerOnly();

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_RECEIPT_MODEL;
  const baseUrl = normalizeOpenAIBaseUrl(process.env.OPENAI_BASE_URL || process.env.OPENAI_API_BASE || "https://api.openai.com/v1");

  if (!apiKey) {
    throw new OcrProviderError("ocr_not_configured", "OpenAI OCR is not configured.");
  }

  if (!model) {
    throw new OcrProviderError("ocr_not_configured", "OpenAI receipt model is not configured.");
  }

  return { apiKey, model, baseUrl };
}

function parseOpenAIResponsePayload(rawPayload: string): OpenAIResponsePayload {
  try {
    return JSON.parse(rawPayload) as OpenAIResponsePayload;
  } catch {
    return {};
  }
}

function openAIErrorMessage(status: number, payload: OpenAIResponsePayload, rawPayload: string) {
  const message = payload.error?.message ?? payload.message ?? payload.msg ?? rawPayload;
  const compact = message.replace(/\s+/g, " ").trim();
  return `OpenAI-compatible OCR request failed with ${status}${compact ? `: ${compact.slice(0, 220)}` : "."}`;
}

function normalizeOpenAIBaseUrl(value: string) {
  return value.replace(/\/+$/, "").replace(/\/responses$/, "").replace(/\/chat\/completions$/, "");
}

function isLikelyChatOnlyModel(model: string) {
  const normalized = model.toLowerCase();
  return normalized.startsWith("gpt-4o") || normalized.startsWith("gpt-4-turbo") || normalized.startsWith("gpt-3.5");
}

async function buildResponsesReceiptContent(input: ReceiptFileInput) {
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

async function buildChatReceiptContent(input: ReceiptFileInput) {
  const dataUrl = await fileToDataUrl(input.file, input.mimeType);
  const textInstruction = {
    type: "text",
    text: `${RECEIPT_EXTRACTION_PROMPT}
Return a JSON object with exactly these top-level keys: merchant, date, total, tax, currency, category, notes, confidence, warnings.
The confidence value must be an object with optional numeric merchant, date, total, tax, currency, and category scores.`,
  };

  if (input.mimeType === "application/pdf") {
    return [
      textInstruction,
      {
        type: "file",
        file: {
          filename: input.filename,
          file_data: dataUrl,
        },
      },
    ];
  }

  return [
    textInstruction,
    {
      type: "image_url",
      image_url: {
        url: dataUrl,
      },
    },
  ];
}

async function fileToDataUrl(file: File | Blob, mimeType: string) {
  const buffer = Buffer.from(await file.arrayBuffer());
  return `data:${mimeType || "application/octet-stream"};base64,${buffer.toString("base64")}`;
}

function parseStructuredReceiptPayload(payload: OpenAIResponsePayload): OpenAIReceiptJson {
  const outputText = extractStructuredOutputText(payload);

  if (!outputText) {
    throw new OcrProviderError("ocr_provider_error", "OpenAI OCR returned no structured receipt output.");
  }

  try {
    return JSON.parse(stripJsonFence(outputText)) as OpenAIReceiptJson;
  } catch {
    throw new OcrProviderError("ocr_provider_error", "OpenAI OCR returned invalid structured receipt output.");
  }
}

function extractStructuredOutputText(payload: OpenAIResponsePayload) {
  if (typeof payload.output_text === "string") {
    return payload.output_text;
  }

  const responsesText = payload.output
    ?.flatMap((item) => item.content ?? [])
    .find((content) => content.type === "output_text" && typeof content.text === "string")?.text;

  if (responsesText) {
    return responsesText;
  }

  for (const choice of payload.choices ?? []) {
    const content = choice.message?.content;

    if (typeof content === "string") {
      return content;
    }

    const textFromParts = content?.find((part) => part.type === "text" && typeof part.text === "string")?.text;
    if (textFromParts) {
      return textFromParts;
    }

    if (typeof choice.text === "string") {
      return choice.text;
    }
  }

  return null;
}

function stripJsonFence(value: string) {
  return value
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function normalizeOpenAIReceiptJson(parsed: OpenAIReceiptJson): ReceiptExtractionResult {
  const warnings = Array.isArray(parsed.warnings) ? parsed.warnings.filter(Boolean) : [];

  return {
    merchant: nullableString(parsed.merchant),
    date: nullableString(parsed.date),
    total: nullableNumber(parsed.total),
    tax: nullableNumber(parsed.tax),
    currency: nullableString(parsed.currency),
    category: normalizeCategory(parsed.category),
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

function normalizeCategory(value: string | null | undefined) {
  const category = nullableString(value);
  if (!category) return "Other";

  const exact = ALLOWED_CATEGORIES.find((allowed) => allowed.toLowerCase() === category.toLowerCase());
  if (exact) return exact;

  const normalized = category.toLowerCase().replace(/[^a-z]+/g, " ").trim();
  if (/\b(meal|food|restaurant|dining|entertainment|coffee|cafe)\b/.test(normalized)) return "Meals";
  if (/\b(travel|hotel|flight|airline|taxi|rideshare|uber|lyft|parking)\b/.test(normalized)) return "Travel";
  if (/\b(office|suppl|stationery|paper|printer|hardware|tools)\b/.test(normalized)) return "Office Supplies";
  if (/\b(software|saas|subscription|cloud|app)\b/.test(normalized)) return "Software";
  if (/\b(fuel|gas|gasoline|diesel)\b/.test(normalized)) return "Fuel";
  if (/\b(utilities|utility|electric|water|phone|internet|telecom)\b/.test(normalized)) return "Utilities";
  if (/\b(rent|lease)\b/.test(normalized)) return "Rent";
  if (/\b(professional|legal|accounting|consulting|service)\b/.test(normalized)) return "Professional Services";
  if (/\b(advertising|ads|marketing|promotion)\b/.test(normalized)) return "Advertising";

  return "Other";
}

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new OcrProviderError("ocr_provider_error", "OCR providers can only run on the server.");
  }
}
