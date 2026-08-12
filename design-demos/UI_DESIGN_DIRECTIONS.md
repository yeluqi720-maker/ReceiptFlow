# ReceiptFlow UI Design Directions

## Demo 1: Ledger Minimal

Best as an alternate broad-utility direction for `/receipt-to-spreadsheet` if Tax Desk underperforms.

This direction is clean, utility-first, and trustworthy. The upload area is prominent, the table preview explains the product quickly, and the visual system is easy to implement with Next.js and Tailwind CSS.

Recommended use:
- A/B test candidate for broad small-business and freelancer traffic.
- Fallback style if tax-season positioning feels too narrow after validation.

Image:
- `receiptflow-demo-1.png`

## Demo 2: Tax Desk

Best for tax-season campaigns and `/receipt-scanner-for-taxes`.

This direction feels more like expense cleanup before filing. It has a warmer document-like texture and a stronger "organize the pile" mood, while still keeping the upload workflow above the fold.

Recommended use:
- Current V1 visual baseline selected by the user.
- Current implemented prototype in `app/page.tsx`.
- Seasonal landing page.
- Ads or outreach around tax prep.

Image:
- `receiptflow-demo-2.png`

## Demo 3: Bookkeeper Console

Best for bookkeeper-oriented messaging.

This direction uses a workspace layout with a sidebar and batch-cleanup framing. It feels more operational and credible for someone handling client receipt cleanup, but it is heavier than the no-login MVP wedge.

Recommended use:
- Future bookkeeper page.
- V1.1 or V2 when client folders or saved sessions exist.

Image:
- `receiptflow-demo-3.png`

## Demo 4: Sheets Native

Best for `/scan-receipts-to-google-sheets`.

This direction emphasizes Google Sheets export as the main value. It uses familiar productivity cues and makes "new Sheet from receipt rows" the strongest promise.

Recommended use:
- Google Sheets SEO page.
- Export-focused acquisition path.

Image:
- `receiptflow-demo-4.png`

## Demo 5: AI Control Room

Best for AI/OCR positioning.

This direction is more technical and premium. It highlights confidence, review control, and AI extraction behavior. It has stronger differentiation, but may feel less approachable for tax-season utility users.

Recommended use:
- AI OCR page.
- Product demo screenshots.
- Later positioning if OCR quality becomes the main selling point.

Image:
- `receiptflow-demo-5.png`

## Product Recommendation

Use Demo 2 as the current V1 base visual system because it has been selected and implemented.

Then adapt:
- Demo 4 for the Google Sheets SEO page.
- Demo 1 as a future A/B test for broader utility positioning.
- Demo 3 after bookkeeper workflows become real.
- Demo 5 only if the product wants a more AI-native brand.
