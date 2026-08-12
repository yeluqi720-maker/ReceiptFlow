import type { ReceiptRow } from "@/types/receipt";

type MetricProps = {
  value: string;
  label: string;
};

type ReceiptPreviewProps = {
  totalAmount: number;
  totalTax: number;
  format: string;
  selectedRow: ReceiptRow | null;
};

export function ReceiptPreview({ totalAmount, totalTax, format, selectedRow }: ReceiptPreviewProps) {
  return (
    <div className="grid gap-[18px] border-t border-[#ecd7b8] p-[18px] md:grid-cols-[0.7fr_1.3fr]">
      <div className="receipt-card min-h-[248px] rounded-[6px] bg-[#f9efe0] p-4 text-[12px] leading-[1.65] text-[#684c2d]">
        {selectedRow ? (
          <>
            <b className="mb-3 block text-[13px]">{selectedRow.merchant || selectedRow.sourceFilename}</b>
            Source {selectedRow.sourceFilename}
            <br />
            Category {selectedRow.category}
            <br />
            Date {selectedRow.date || "Needs review"}
            <br />
            Tax {selectedRow.tax === null ? "Needs review" : selectedRow.tax.toFixed(2)}
            <br />
            Total {selectedRow.total === null ? "Needs review" : selectedRow.total.toFixed(2)}
            {selectedRow.warnings.length ? (
              <>
                <br />
                <span className="font-bold text-rust">{selectedRow.warnings[0]}</span>
              </>
            ) : null}
          </>
        ) : (
          <>
            <b className="mb-3 block text-[13px]">NO RECEIPT SELECTED</b>
            Upload receipts
            <br />
            or load sample output
            <br />
            to preview source details.
          </>
        )}
      </div>

      <div className="grid grid-cols-1 content-start gap-3 pt-7 sm:grid-cols-3">
        <Metric value={`$${totalAmount}`} label="total expenses" />
        <Metric value={`$${totalTax}`} label="sales tax" />
        <Metric value={format} label="ready" />
      </div>
    </div>
  );
}

function Metric({ value, label }: MetricProps) {
  return (
    <div className="rounded-[8px] border border-[#e4cba6] bg-[#fffdf8] p-4">
      <strong className="block text-2xl font-black">{value}</strong>
      <span className="text-xs">{label}</span>
    </div>
  );
}
