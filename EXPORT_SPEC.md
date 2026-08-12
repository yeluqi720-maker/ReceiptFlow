# ReceiptFlow Export Spec

## 1. Export Formats

V1 supports:
- CSV
- XLSX
- Google Sheets

Export requires:
- Valid email.
- At least one row.

## 2. Column Order

1. Date
2. Merchant
3. Category
4. Total
5. Tax
6. Currency
7. Notes
8. Source filename

## 3. Field Formatting

Date:
- `YYYY-MM-DD`

Total/tax:
- numeric values in exported files
- blank when null
- do not include `$` in raw exported numeric cells

Currency:
- ISO code, default `USD`

Notes:
- plain text
- no HTML

## 4. CSV

Requirements:
- UTF-8.
- Header row.
- Comma separated.
- Quote values that contain commas, quotes, or line breaks.

Filename:
- `receiptflow-receipts-YYYY-MM-DD.csv`

## 5. XLSX

Requirements:
- One worksheet named `Receipts`.
- Header row bold.
- Date cells formatted as date where practical.
- Total/tax formatted as currency where practical.

Filename:
- `receiptflow-receipts-YYYY-MM-DD.xlsx`

## 6. Google Sheets

Requirements:
- Create a new spreadsheet in user's Google Drive.
- Sheet title: `ReceiptFlow Receipts YYYY-MM-DD`.
- First worksheet name: `Receipts`.
- Write same column order as CSV/XLSX.
- Freeze header row if practical.

OAuth:
- Start only after email gate.
- Use minimum scopes needed to create/write spreadsheet.
- Store reviewed rows in a short-lived server-side export session before redirecting to Google.
- OAuth `state` should contain only the signed short-lived `exportSessionId` reference plus anti-replay metadata, never reviewed rows or user receipt data.
- Do not put reviewed rows, receipt contents, or Google access tokens in URL query strings.

Failure:
- Show retry.
- Offer CSV/XLSX fallback.

## 7. Export Event Logging

On every export attempt, log:
- email
- session id
- format
- receipt count
- success
- error message if failed

Do not log:
- merchant names
- totals
- receipt text
- source file contents

## 8. Google Sheets Technical Flow

1. User selects Google Sheets.
2. User submits valid email.
3. Server creates `lead`.
4. Server creates `export_session` with reviewed rows and 30-minute expiry.
5. Server redirects to Google OAuth with signed `state`.
6. Callback validates `state` and `export_session`.
7. Server exchanges code for tokens.
8. Server creates spreadsheet and writes rows.
9. Server marks `export_session` completed.
10. Server redirects user back with spreadsheet URL or failure state.
