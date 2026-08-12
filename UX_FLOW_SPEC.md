# ReceiptFlow UX Flow Spec

## 1. Core Flow

1. User lands on tool page.
2. User uploads files without login.
3. System validates files.
4. System extracts receipt fields.
5. User reviews and edits table.
6. User selects export format.
7. System asks for email.
8. User submits valid email.
9. System generates export.

## 2. States

### Initial

Visible:
- Headline.
- Upload panel.
- Sample output preview.
- Trust pills.

Primary action:
- Upload receipts.

Secondary action:
- View output.

### Files Selected

Visible:
- File count.
- Per-file status.
- Message: `Review the table before export.`

### Validating

Visible:
- Per-file validating state.
- Upload buttons disabled if validation is active.

### Processing OCR

Visible:
- Table rows with `Processing`.
- Export button disabled or warns that processing is incomplete.

### Ready

Visible:
- Editable rows.
- Export controls.
- Email gate available.

### Needs Review

Visible:
- Row warning.
- Missing/uncertain fields highlighted.
- Export still allowed if user chooses.

### Failed

Visible:
- Row remains.
- Retry action.
- Manual edit allowed.
- Export can proceed with other rows.

### Email Gate

Visible:
- Modal with email field.
- Export format in title.
- Copy: `No ReceiptFlow account is created.`

Validation:
- Invalid email shows inline error.
- Valid email unlocks export.

### Export Success

CSV/XLSX:
- File downloads.
- Notice shows success.

Google Sheets:
- Show spreadsheet link.

### Export Failure

Visible:
- Error message.
- Retry action.
- CSV/XLSX fallback for Google Sheets failure.

## 3. Interaction Requirements

- Upload button opens file picker.
- View output reloads sample rows.
- Table cells are editable.
- Category uses select.
- Export format segmented control changes format state.
- Email modal can be closed.
- Invalid email does not unlock export.

## 4. Mobile Requirements

- Header nav can collapse or hide secondary nav.
- Upload panel stays above preview.
- Table can scroll horizontally.
- Export bar wraps without overlap.
- Buttons retain readable text.

## 5. Copy Rules

Use plain utility copy.

Avoid:
- tax compliance claims
- accounting integration promises
- "AI magic" claims before OCR quality is proven

