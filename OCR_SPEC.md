# ReceiptFlow OCR Spec

## 1. V1 Recommendation

Use OpenAI vision-based structured extraction through a server-side provider.

Provider order:
1. `mock-provider` for local development.
2. `openai-provider` for production V1.
3. Future fallback: Google Document AI OCR raw-text extraction.

Model:
- Configure via `OPENAI_RECEIPT_MODEL`.
- Before production, verify the selected model is vision-capable, supports structured output, and meets cost/latency targets.
- Do not hard-code model names inside UI code.

## 2. Input Rules

Accepted:
- JPG
- JPEG
- PNG
- WEBP
- PDF pages converted to images

Reject:
- unsupported file formats
- files over 10 MB
- batches over 10 files
- PDFs over configured page limit

Preprocess:
- Resize very large images before OCR.
- Preserve enough detail for small receipt text.
- Strip EXIF metadata when possible.
- Prefer server-side preprocessing so original files do not linger in browser state longer than needed.

## 3. Output Fields

Required:
- merchant
- date
- total
- tax
- currency
- category
- notes

Internal:
- confidence by field
- warnings
- provider
- duration
- source filename

## 4. Structured Output Schema

```ts
type ReceiptExtractionResult = {
  merchant: string | null
  date: string | null
  total: number | null
  tax: number | null
  currency: string | null
  category: string | null
  notes: string | null
  confidence: {
    merchant?: number
    date?: number
    total?: number
    tax?: number
    currency?: number
    category?: number
  }
  warnings: string[]
}
```

Implementation note:
- The OpenAI Responses API provider uses strict JSON schema output.
- Nested `confidence` fields are required in the schema and may be returned as `null`; the server normalizes confidence before exposing receipt rows so UI confidence values remain numeric-only.

## 5. Prompt Requirements

System behavior:
- Extract only values visible or strongly implied by the receipt.
- Do not invent totals, dates, or merchant names.
- Normalize dates to `YYYY-MM-DD`.
- Use `USD` when the receipt appears US-based and no currency is explicit.
- Return `null` for missing fields.
- Add warnings for unreadable, cropped, ambiguous, or low-confidence fields.

Category choices:
- Meals
- Travel
- Office Supplies
- Software
- Fuel
- Utilities
- Rent
- Professional Services
- Advertising
- Other

Category normalization:
- Prototype labels such as `Supplies` should map to production category `Office Supplies`.
- OpenAI-compatible providers may return near-match labels such as `Meals & Entertainment`; the server must normalize every provider category into the allowed V1 category list before exposing rows or exports.
- Export should use production category names.

Prompt skeleton:

```text
You are extracting expense data from a US receipt or invoice for spreadsheet export.
Return strict JSON matching the provided schema.
Do not include prose.
If a field is unreadable or missing, return null and add a warning.
Normalize date to YYYY-MM-DD.
Use USD if the receipt appears US-based and currency is not shown.
Choose one category from the allowed category list.
Never invent a total, tax, merchant, or date.
```

## 6. Confidence Rules

Suggested scoring:
- `0.9-1.0`: clearly visible and unambiguous.
- `0.7-0.89`: likely correct.
- `0.4-0.69`: uncertain, flag for review.
- below `0.4`: return null when possible.

UI flags:
- total missing or confidence below `0.7`
- date missing or confidence below `0.7`
- merchant missing or confidence below `0.6`

## 7. Failure Handling

Provider timeout:
- Mark row `failed`.
- Allow retry.

Partial extraction:
- Mark row `needs_review`.
- Show available fields.

Unreadable file:
- Keep row editable.
- Add warning: `Receipt is unreadable or cropped.`

## 8. Cost Controls

- Compress images before sending.
- Limit batch size.
- Rate-limit anonymous traffic.
- Track estimated provider cost.
- Keep mock provider available for development.
- Do not re-run OCR automatically on every table edit.

## 9. Test Set

Create a private local test set of 30-50 receipts:
- clear photo
- blurry photo
- PDF invoice
- email screenshot
- sales tax present
- no tax
- tip line
- multiple totals
- low contrast scan
- cropped merchant

Measure:
- merchant accuracy
- date accuracy
- total accuracy
- tax accuracy
- category usefulness
- average processing cost
- average processing time

Local sample runner:
- Place at least 30 private receipt samples in `qa/receipt-samples/`, or set `RECEIPTFLOW_RECEIPT_SAMPLES_DIR`.
- Optional ground truth file: `expected.json`, keyed by filename, with `merchant`, `date`, `total`, `tax`, and `category`.
- Run `pnpm.cmd qa:openai-ocr-samples` against a local server configured with `OPENAI_API_KEY`, `OPENAI_RECEIPT_MODEL`, and `OCR_PROVIDER=openai`.
- The runner reports aggregate counts and field accuracy only; it must not print raw OCR text or full receipt contents.
