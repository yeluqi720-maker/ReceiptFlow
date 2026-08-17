# ReceiptFlow 30-Day Organic Growth Experiment Plan

Date: 2026-08-17

Goal:
- Validate whether US small operators will upload receipts, review OCR rows, submit email, and export spreadsheets.

Guardrails:
- No login positioning.
- No saved receipt history.
- No accounting-suite claims.
- No tax filing or tax advice claims.
- No cashback/rewards positioning.
- No QuickBooks/Xero integration claims.
- No spam, fake reviews, private scraping, or platform rule evasion.

## North-Star Funnel

| Stage | Event | Target |
| --- | --- | --- |
| Landing | `landing_view` | 1,000 qualified visits in 30 days |
| Activation | `upload_started` | 20%+ from tool pages |
| Value proof | `ocr_completed` | 80%+ of accepted uploads |
| Lead | `email_submitted` | 8-12%+ of visits or 35%+ of OCR completions |
| Export | `export_completed` | 90%+ after email |

Privacy:
- Track only event names, path, export format, receipt count, provider/status metadata, and error codes.
- Do not track receipt content, merchant names, totals, source filenames, raw OCR text, or exported rows.

## Days 1-7: Foundation And Proof

| Experiment | Codex/local actions | User-only actions | KPI | Decision rule |
| --- | --- | --- | --- | --- |
| Publish high-intent pages | Build/verify `/receipt-to-excel`, `/scan-receipts-to-excel`, `/receipt-ocr-online`, `/receipt-scanner-for-taxes`, `/receipt-scanner-for-small-business`; update sitemap | Submit sitemap in Google Search Console | All pages indexed or discovered | Fix crawl/index issues before adding more pages |
| Keyword evidence matrix | Maintain `docs/seo-keyword-research.md` with sources and page targets | Pull precise Keyword Planner volume/CPC if account exists | P0/P1 terms mapped | Do not build pages for unsupported intent |
| Production OCR proof | Use public and private receipt samples; log only aggregate status | Provide 10-30 private representative receipts | OCR success and correction notes | If total/date unreliable, pause paid traffic |
| Basic analytics audit | Confirm event helper excludes content | Connect analytics provider if desired | Events fire without content | Do not launch Ads until event path is visible |

First 7-day validation target:
- 100 targeted visitors
- 50 upload starts
- 20 email captures
- 10 successful exports

## Days 8-14: Content And Distribution

| Experiment | Codex/local actions | User-only actions | KPI | Decision rule |
| --- | --- | --- | --- | --- |
| Excel workflow article | Draft tutorial: "How to scan receipts into Excel without typing every row" with tool CTA above fold | Publish and share from founder account | Upload starts from tutorial | Keep if upload rate > 10% |
| Google Sheets workflow article | Draft tutorial for Sheets export and fallback CSV/XLSX | Share in relevant Google Sheets/Excel communities where allowed | Email submissions for Sheets format | Keep if Sheets-format leads appear |
| Tax-season checklist | Create lead magnet outline/checklist and page copy | Share with freelancers/contractor communities | Email captures | Keep if saves/replies show tax urgency |
| Directory submissions | Prepare short descriptions and screenshots | Submit to Product Hunt, Toolify, Futurepedia, There's An AI For That, Uneed, BetaList | Referral visits and upload starts | Keep directories that send activated traffic |

## Days 15-21: Outreach And Feedback

| Experiment | Codex/local actions | User-only actions | KPI | Decision rule |
| --- | --- | --- | --- | --- |
| Bookkeeper cleanup offer | Draft email/DM: "50 receipts cleaned into a spreadsheet for feedback" | Send to 30 small bookkeeping firms | Replies, uploads, qualitative objections | Continue if 3+ qualified replies |
| Freelancer/contractor outreach | Draft short founder post and FAQ answers | Post on relevant communities without spam | Upload starts and comments | Continue only where discussion is welcomed |
| Comparison content research | Research lightweight alternatives vs Expensify/Shoeboxed/Dext | Avoid trademark bidding/copy misuse | Organic impressions | Build comparison only if SERP allows useful differentiation |
| Template lead magnet | Draft free receipt spreadsheet template | Publish template link with OCR CTA | Template downloads to uploads | Keep if template users upload receipts |

## Days 22-30: Scale What Worked

| Experiment | Codex/local actions | User-only actions | KPI | Decision rule |
| --- | --- | --- | --- | --- |
| Refresh winning pages | Improve pages with observed search terms and FAQs | Request indexing for updated pages | Better CTR/upload rate | Keep edits that improve activation |
| Small Ads test prep | Use `docs/google-ads-test-pack.md` to create exact/phrase test | Launch low-budget campaign | Cost per email/export | Pause any query with wrong intent |
| Test larger-batch demand | Add copy or modal prompt for users hitting limits | Review inbound requests | Paid-intent requests | Consider pricing only after repeated asks |
| Growth retrospective | Summarize channel metrics and user objections | Decide next 30-day focus | Clear go/no-go | Double down on best page/channel pair |

## Messaging Library

Use:
- "Receipts in. Clean spreadsheet out."
- "Upload receipts, review rows, export CSV, Excel, or Google Sheets."
- "No ReceiptFlow account required."
- "Review before export."
- "Built for US receipts."

Avoid:
- "IRS-ready"
- "Tax guaranteed"
- "Accounting automation suite"
- "QuickBooks sync"
- "Earn money scanning receipts"
- "Receipt rewards"

## Channel Priority

1. Search-intent SEO pages.
2. Exact/phrase Google Ads after event tracking is ready.
3. Google Sheets and Excel workflow content.
4. Tax-season freelancer/contractor content.
5. Bookkeeper outreach.
6. Tool directories.

## Codex-Executable Follow-Ups

- Add FAQ schema and SoftwareApplication schema to SEO pages.
- Add a privacy-safe analytics provider integration.
- Create a receipt spreadsheet template lead magnet.
- Draft outreach copy and directory submission copy.
- Build a lightweight Search Console/Ads reporting sheet template.
