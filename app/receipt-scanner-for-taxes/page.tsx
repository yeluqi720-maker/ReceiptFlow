import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt Scanner for Taxes | ReceiptFlow",
  description: "Organize receipt photos and PDFs into editable spreadsheet rows for tax-season expense cleanup. No account required.",
};

const faqs = [
  {
    question: "Is ReceiptFlow tax filing software?",
    answer: "No. ReceiptFlow helps organize receipt data into a spreadsheet. It does not file taxes or provide tax advice.",
  },
  {
    question: "Can I review totals before export?",
    answer: "Yes. The review table is editable so you can check date, total, tax, and category before exporting.",
  },
  {
    question: "Can I export for my accountant?",
    answer: "Yes. Use CSV, Excel, or Google Sheets export after reviewing the rows.",
  },
];

export default function ReceiptScannerForTaxesPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt Scanner for Taxes"
        subcopy="Organize receipt photos, PDFs, and screenshots into reviewed spreadsheet rows for tax-season cleanup."
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Receipt scanner for taxes FAQ</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {faqs.map((item) => (
              <article key={item.question}>
                <h3 className="text-sm font-extrabold text-[#633f19]">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#684c2d]">{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-rust">
            <a href="/receipt-to-spreadsheet">Receipt to spreadsheet</a>
            <a href="/receipt-scanner-for-small-business">Small business receipts</a>
            <a href="/receipt-to-excel">Receipt to Excel</a>
          </div>
        </div>
      </section>
    </>
  );
}
