import type { Metadata } from "next";
import { ReceiptFlowTool } from "@/components/receipt-flow/ReceiptFlowTool";

export const metadata: Metadata = {
  title: "Scan Receipts to Google Sheets | ReceiptFlow",
  description: "Turn receipts into reviewed rows and create a new Google Sheet after export. Upload first, no ReceiptFlow account required.",
};

const faqs = [
  {
    question: "Can ReceiptFlow create a Google Sheet?",
    answer: "Yes. Google Sheets export starts after email capture and uses a short-lived server-side export session.",
  },
  {
    question: "Are receipt rows passed through the OAuth URL?",
    answer: "No. Reviewed rows stay in the server-side export session before OAuth starts.",
  },
  {
    question: "What if Google Sheets export fails?",
    answer: "You can still use CSV or Excel export as a fallback from the same reviewed rows.",
  },
];

export default function ScanReceiptsToGoogleSheetsPage() {
  return (
    <>
      <ReceiptFlowTool
        headline="Scan Receipts to Google Sheets"
        subcopy="Turn receipts into reviewed rows and create a new Google Sheet after export. Upload first, no ReceiptFlow account required."
        initialFormat="Sheets"
      />
      <section className="bg-paper px-6 pb-16 sm:px-10 lg:px-14">
        <div className="mx-auto max-w-[920px] border-t border-[#d7b98d] pt-10">
          <h2 className="text-2xl font-extrabold text-ink">Google Sheets receipt export FAQ</h2>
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
            <a href="/receipt-to-csv">Receipt to CSV</a>
          </div>
        </div>
      </section>
    </>
  );
}
