import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt to Excel Converter | ReceiptFlow",
  description: "Upload receipt images, PDFs, or screenshots and export editable Excel rows with merchant, date, total, tax, and category.",
};

const faqs = [
  {
    question: "Can I turn receipts into an Excel file?",
    answer: "Yes. Upload receipt files, review the extracted rows, then choose Excel before export.",
  },
  {
    question: "What fields are included?",
    answer: "The reviewed export includes date, merchant, category, total, tax, currency, notes, and source filename.",
  },
  {
    question: "Do I need a ReceiptFlow account?",
    answer: "No. Upload and review happen without login. Email is requested only when you export.",
  },
];

export default function ReceiptToExcelPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt to Excel Converter"
        subcopy="Upload receipts, invoices, or screenshots and export editable Excel rows for expense cleanup."
        initialFormat="Excel"
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Receipt to Excel FAQ</h2>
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
            <a href="/scan-receipts-to-excel">Scan receipts to Excel</a>
            <a href="/receipt-to-csv">Receipt to CSV</a>
          </div>
        </div>
      </section>
    </>
  );
}
