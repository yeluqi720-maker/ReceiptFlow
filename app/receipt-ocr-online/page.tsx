import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt OCR Online | ReceiptFlow",
  description: "Use online receipt OCR to extract merchant, date, total, tax, and category into editable spreadsheet rows.",
};

const faqs = [
  {
    question: "What does receipt OCR extract?",
    answer: "ReceiptFlow extracts structured fields such as merchant, date, total, tax, currency, category, notes, and source filename.",
  },
  {
    question: "Can I export the OCR result?",
    answer: "Yes. After review, export to CSV, Excel, or Google Sheets depending on your workflow.",
  },
  {
    question: "What happens if OCR is uncertain?",
    answer: "Rows can be marked for review. You can edit blanks or uncertain fields before exporting.",
  },
];

export default function ReceiptOcrOnlinePage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt OCR Online"
        subcopy="Extract receipt fields into editable spreadsheet rows, then export CSV, Excel, or Google Sheets."
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Receipt OCR FAQ</h2>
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
            <a href="/receipt-to-excel">Receipt to Excel</a>
            <a href="/receipt-to-csv">Receipt to CSV</a>
          </div>
        </div>
      </section>
    </>
  );
}
