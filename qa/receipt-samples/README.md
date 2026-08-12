# Receipt OCR Sample Set

Place at least 30 private receipt samples in this directory before running:

```bash
pnpm.cmd qa:openai-ocr-samples
```

Supported file types:
- `.jpg`
- `.jpeg`
- `.png`
- `.webp`
- `.pdf`

Optional ground truth:
- Copy `expected.example.json` to `expected.json`.
- Key entries by exact filename.
- Include only fields you want scored.

Privacy rules:
- Do not commit private receipt samples.
- Do not commit `expected.json` if it contains private merchant or spending data.
- The QA runner prints aggregate accuracy only and does not print raw OCR text.
