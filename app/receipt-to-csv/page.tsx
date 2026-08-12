import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt to CSV Converter | ReceiptFlow",
  description: "Convert receipt images, PDFs, and screenshots into a clean CSV file with merchant, date, total, tax, and category.",
};

const faqs = [
  {
    question: "What columns are in the CSV?",
    answer: "CSV exports include date, merchant, category, total, tax, currency, notes, and source filename.",
  },
  {
    question: "Can I edit rows before CSV export?",
    answer: "Yes. The review table is editable, and optional blanks export as blank CSV cells.",
  },
  {
    question: "Can I also export Excel or Google Sheets?",
    answer: "Yes. Choose Excel or Sheets in the export control before submitting email.",
  },
];

export default function ReceiptToCsvPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt to CSV Converter"
        subcopy="Convert receipt images, PDFs, and screenshots into a clean CSV file with merchant, date, total, tax, and category."
        initialFormat="CSV"
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Receipt to CSV FAQ</h2>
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
            <a href="/scan-receipts-to-google-sheets">Scan receipts to Google Sheets</a>
          </div>
        </div>
      </section>
    </>
  );
}
