import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Receipt to Spreadsheet | ReceiptFlow",
  description: "Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet. No account required.",
};

const faqs = [
  {
    question: "What file types can I upload?",
    answer: "ReceiptFlow accepts JPG, PNG, WEBP, and PDF files up to the V1 batch limits.",
  },
  {
    question: "Do I need an account?",
    answer: "No. You can upload and review receipts without a ReceiptFlow account. Email is only required before export.",
  },
  {
    question: "Can I edit the spreadsheet before exporting?",
    answer: "Yes. Review rows are editable before you download CSV, Excel, or start a Google Sheets export.",
  },
];

export default function ReceiptToSpreadsheetPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Receipt to Spreadsheet"
        subcopy="Upload receipts, invoices, or screenshots and export a clean CSV, Excel file, or Google Sheet."
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Receipt to spreadsheet FAQ</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {faqs.map((item) => (
              <article key={item.question}>
                <h3 className="text-sm font-extrabold text-[#633f19]">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#684c2d]">{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-rust">
            <a href="/">ReceiptFlow home</a>
            <a href="/scan-receipts-to-google-sheets">Scan receipts to Google Sheets</a>
            <a href="/receipt-to-csv">Receipt to CSV</a>
          </div>
        </div>
      </section>
    </>
  );
}
