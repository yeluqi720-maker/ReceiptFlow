import type { ReceiptExtractionResult, ReceiptFileInput } from "@/lib/ocr/types";
import { mockReceiptExtractionProvider } from "@/lib/ocr/mock-provider";
import { openAIReceiptExtractionProvider } from "@/lib/ocr/openai-provider";

export type ReceiptExtractionProvider = {
  name: string;
  extractReceipt(input: ReceiptFileInput): Promise<ReceiptExtractionResult>;
};

export type ReceiptExtractionProviderMode = "mock" | "openai";

export function getReceiptExtractionProvider(): ReceiptExtractionProvider {
  const mode = getReceiptExtractionProviderMode();
  return mode === "openai" ? openAIReceiptExtractionProvider : mockReceiptExtractionProvider;
}

export function getReceiptExtractionProviderMode(): ReceiptExtractionProviderMode {
  const configuredMode = process.env.OCR_PROVIDER;
  return configuredMode === "openai" ? "openai" : "mock";
}
