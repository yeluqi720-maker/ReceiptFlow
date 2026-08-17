import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Scan Receipts to Excel | ReceiptFlow",
  description: "Scan receipt photos, PDFs, and screenshots into reviewed Excel-ready rows. Upload first, no ReceiptFlow account required.",
};

const faqs = [
  {
    question: "Can I scan receipt photos into Excel?",
    answer: "Yes. ReceiptFlow extracts receipt fields into editable rows that can be exported as an Excel workbook.",
  },
  {
    question: "Can I fix OCR mistakes before export?",
    answer: "Yes. Review the table, edit any field, and delete rows before downloading Excel.",
  },
  {
    question: "Are receipt files saved as history?",
    answer: "No. ReceiptFlow is designed as a temporary no-login export workflow, not a saved receipt vault.",
  },
];

export default function ScanReceiptsToExcelPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Scan Receipts to Excel"
        subcopy="Turn receipt photos, PDFs, and screenshots into editable Excel-ready expense rows."
        initialFormat="Excel"
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Scan receipts to Excel FAQ</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {faqs.map((item) => (
              <article key={item.question}>
                <h3 className="text-sm font-extrabold text-[#633f19]">{item.question}</h3>
                <p className="mt-2 text-sm leading-6 text-[#684c2d]">{item.answer}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4 text-sm font-bold text-rust">
            <a href="/receipt-to-excel">Receipt to Excel</a>
            <a href="/scan-receipts-to-google-sheets">Scan receipts to Google Sheets</a>
            <a href="/receipt-to-spreadsheet">Receipt to spreadsheet</a>
          </div>
        </div>
      </section>
    </>
  );
}
