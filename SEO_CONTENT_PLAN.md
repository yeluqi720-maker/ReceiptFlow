# ReceiptFlow SEO Content Plan

## 1. Launch Pages

Initial pages:
- `/receipt-to-spreadsheet`
- `/scan-receipts-to-google-sheets`
- `/receipt-to-csv`

Do not launch all long-tail pages until core tool quality is acceptable.

Current implementation note:
- `/` is the current prototype route.
- Production acquisition pages should reuse the tool component and then either redirect `/` to `/receipt-to-spreadsheet` or keep `/` as a lightweight canonical entry page.

## 2. Shared Page Rules

Each page should:
- Put upload tool above the fold.
- Use one search-intent H1.
- Include an example output table.
- Include privacy/trust copy.
- Include FAQ.
- Link to the other launch pages.
- Be discoverable through `app/sitemap.ts` and allow non-API crawling through `app/robots.ts`.

Avoid:
- generic AI hype
- tax compliance guarantees
- claims about accounting integrations

## 3. `/receipt-to-spreadsheet`

Title:
- `Receipt to Spreadsheet | ReceiptFlow`

Meta:
- `Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet. No account required.`

H1:
- `Receipt to Spreadsheet`

Primary CTA:
- `Upload receipts`

Intent:
- Broad tool intent.

## 4. `/scan-receipts-to-google-sheets`

Title:
- `Scan Receipts to Google Sheets | ReceiptFlow`

Meta:
- `Turn receipts into reviewed rows and create a new Google Sheet after export. Upload first, no ReceiptFlow account required.`

H1:
- `Scan Receipts to Google Sheets`

Primary CTA:
- `Upload receipts`

Intent:
- Google Sheets export intent.

Visual direction:
- Adapt Demo 4.

## 5. `/receipt-to-csv`

Title:
- `Receipt to CSV Converter | ReceiptFlow`

Meta:
- `Convert receipt images, PDFs, and screenshots into a clean CSV file with merchant, date, total, tax, and category.`

H1:
- `Receipt to CSV Converter`

Primary CTA:
- `Upload receipts`

Intent:
- Fast CSV export.

## 6. Later Pages

Add after validation:
- `/receipt-scanner-for-small-business`
- `/receipt-scanner-for-taxes`
- `/receipt-ocr-online`
- `/receipt-organizer-for-bookkeepers`

## 7. FAQ Seeds

- What file types can I upload?
- Do I need an account?
- Can I export to Google Sheets?
- Are my receipt files stored?
- What fields does ReceiptFlow extract?
- Can I edit the spreadsheet before exporting?
