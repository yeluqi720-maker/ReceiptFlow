import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt Scanner for Small Business | ReceiptFlow",
  description: "Scan small-business receipts into editable spreadsheet rows and export CSV, Excel, or Google Sheets without creating an account.",
};

const faqs = [
  {
    question: "Is this a full expense management system?",
    answer: "No. ReceiptFlow is a lightweight export-first tool for turning messy receipts into a clean spreadsheet.",
  },
  {
    question: "Can I upload batches?",
    answer: "Yes. V1 supports basic batch upload within file count and size limits.",
  },
  {
    question: "Can bookkeepers use it?",
    answer: "Yes, especially for quick cleanup jobs, but V1 does not include client folders or saved history.",
  },
];

export default function ReceiptScannerForSmallBusinessPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt Scanner for Small Business"
        subcopy="Clean up small-business receipt photos and PDFs into editable rows for CSV, Excel, or Google Sheets."
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Small business receipt scanner FAQ</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {faqs.map((item) => (
              <article key={item.question}>
                <h3 className="text-sm font-extrabold text-[#633f19]">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#684c2d]">{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-rust">
            <a href="/receipt-scanner-for-taxes">Receipt scanner for taxes</a>
            <a href="/receipt-to-spreadsheet">Receipt to spreadsheet</a>
            <a href="/scan-receipts-to-google-sheets">Scan receipts to Google Sheets</a>
          </div>
        </div>
      </section>
    </>
  );
}
