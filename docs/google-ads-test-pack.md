# ReceiptFlow Google Ads Test Pack

Date: 2026-08-17

Goal:
- Validate high-intent US search demand for a no-login receipt-to-spreadsheet workflow.
- Start with exact and phrase match only.
- Do not use broad match until upload, OCR, email, and export conversion data exists.

## Campaign Settings

| Setting | Recommendation |
| --- | --- |
| Geo | United States |
| Language | English |
| Network | Google Search only for first test |
| Daily budget | Start low, for example USD 20-50/day total until conversion signal exists |
| Bidding | Maximize clicks with CPC cap or manual CPC if available; switch only after conversion volume |
| Primary conversion | `email_submitted` or `export_completed` |
| Secondary conversions | `upload_started`, `ocr_completed` |
| Landing rule | Each ad group routes to the exact matching page |

## Shared Negative Keywords

Add as phrase or exact negatives:

- cash back
- rewards
- gift cards
- fetch
- receipt hog
- fake receipt
- receipt printer
- template
- job
- salary
- app rewards
- scan receipts for money
- scan receipts to earn

## Ad Group 1: Receipt To Spreadsheet / Excel

Landing page:
- `/receipt-to-spreadsheet`
- `/receipt-to-excel` when the query contains Excel

Keywords:
- `[receipt to spreadsheet]`
- `"receipt to spreadsheet"`
- `[receipt to excel]`
- `"receipt to excel"`
- `[scan receipts to excel]`
- `"scan receipts to excel"`

Headlines:
- Receipt To Spreadsheet
- Upload Receipts, Export Excel
- No Account Receipt Cleanup

Descriptions:
- Upload receipts or PDFs, review editable rows, and export CSV, Excel, or Google Sheets.
- Turn messy receipt files into a clean spreadsheet. Review before export. No ReceiptFlow account.

Primary conversion:
- `email_submitted`

Stop/scale rule:
- Stop a keyword if it spends 2x target cost per lead with no email submissions.
- Scale exact terms that reach upload start rate above 20% and email submission rate above 8-10%.

## Ad Group 2: Receipt To CSV

Landing page:
- `/receipt-to-csv`

Keywords:
- `[receipt to csv]`
- `"receipt to csv"`
- `[receipt to csv converter]`
- `"receipt to csv converter"`
- `"receipt csv converter"`

Headlines:
- Receipt To CSV Converter
- Export Receipts As CSV
- Clean CSV From Receipts

Descriptions:
- Convert receipt images, PDFs, and screenshots into editable CSV rows for expense cleanup.
- Review merchant, date, total, tax, and category before downloading your CSV.

Primary conversion:
- `export_completed` for CSV, or `email_submitted` if export tracking is not mature.

Stop/scale rule:
- Pause queries that include rewards, cashback, printer, or fake receipt.
- Scale if CSV export completion rate is higher than Excel/Sheets.

## Ad Group 3: Scan Receipts To Google Sheets

Landing page:
- `/scan-receipts-to-google-sheets`

Keywords:
- `[scan receipts to google sheets]`
- `"scan receipts to google sheets"`
- `[receipts to google sheets]`
- `"receipts to google sheets"`

Headlines:
- Scan Receipts To Sheets
- Receipt Rows For Google Sheets
- Review Before Sheets Export

Descriptions:
- Upload receipts first, review rows, then create a Google Sheet after export.
- No ReceiptFlow account. CSV and Excel fallback stay available if Sheets export fails.

Primary conversion:
- `email_submitted` with export format `google_sheets`

Stop/scale rule:
- If OAuth drop-off is high, keep Ads running only when CSV/XLSX fallback converts.
- Scale when Sheets-intent leads request Google workflow or larger batches.

## Ad Group 4: Receipt Scanner For Taxes

Landing page:
- `/receipt-scanner-for-taxes`

Keywords:
- `[receipt scanner for taxes]`
- `"receipt scanner for taxes"`
- `[receipt tracker for taxes]`
- `"organize receipts for taxes"`

Headlines:
- Receipt Scanner For Taxes
- Organize Receipts For Taxes
- Export Tax-Season Receipts

Descriptions:
- Organize receipt photos and PDFs into editable spreadsheet rows for tax-season cleanup.
- ReceiptFlow helps prepare a spreadsheet. It does not file taxes or provide tax advice.

Primary conversion:
- `email_submitted`

Stop/scale rule:
- Increase budget from January through April if upload and email rates are healthy.
- Pause any query that implies tax filing, IRS guarantee, or tax advice.

## Ad Group 5: Receipt OCR Online

Landing page:
- `/receipt-ocr-online`

Keywords:
- `[receipt ocr online]`
- `"receipt ocr online"`
- `[free receipt ocr]`
- `"free receipt ocr"`
- `"receipt ocr software"`

Headlines:
- Receipt OCR Online
- Extract Receipt Fields
- OCR Receipts To Rows

Descriptions:
- Extract merchant, date, total, tax, and category into editable spreadsheet rows.
- Upload, review, and export. No login before receipt OCR.

Primary conversion:
- `ocr_completed`

Stop/scale rule:
- Watch cost carefully; OCR-intent clicks may include developers and API shoppers.
- Move API/developer queries to negative or a separate future campaign.

## Tracking Requirements

Allowed:
- landing page path
- upload started
- OCR completed/failed
- export format
- receipt count
- email submitted
- export completed/failed

Do not send:
- receipt image/PDF contents
- raw OCR text
- merchant names
- totals/tax amounts
- filenames
- full exported rows

## User-Only Setup

- Access Google Ads account.
- Confirm billing and conversion tracking.
- Pull exact volume/CPC/forecast from Keyword Planner.
- Add campaign and negative keyword lists.
- Review search terms daily for the first week.
