"use client";

import { useState } from "react";
import { ChevronDown, Trash2 } from "lucide-react";
import { prototypeCategories } from "@/lib/receipt-flow/constants";
import type { ReceiptRow, ReceiptStatus } from "@/types/receipt";

type ReceiptReviewTableProps = {
  rows: ReceiptRow[];
  onUpdateRow: (id: string, key: keyof ReceiptRow, value: string) => void;
  onDeleteRow: (id: string) => void;
  onBatchCategory: (category: string) => void;
  selectedRowId: string | null;
  onSelectRow: (id: string) => void;
};

export function ReceiptReviewTable({
  rows,
  onUpdateRow,
  onDeleteRow,
  onBatchCategory,
  selectedRowId,
  onSelectRow,
}: ReceiptReviewTableProps) {
  const [batchCategory, setBatchCategory] = useState("Office Supplies");

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#ecd7b8] px-[18px] py-3 text-[13px]">
        <span className="font-extrabold text-[#633f19]">{rows.length} receipt{rows.length === 1 ? "" : "s"}</span>
        <div className="flex items-center gap-2">
          <label className="relative">
            <select
              value={batchCategory}
              onChange={(event) => setBatchCategory(event.target.value)}
              className="h-8 appearance-none rounded-[7px] border border-[#d7b98d] bg-[#fff7eb] px-3 pr-7 text-xs font-bold text-[#633f19] outline-none"
            >
              {prototypeCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 top-2" size={13} />
          </label>
          <button
            onClick={() => onBatchCategory(batchCategory)}
            disabled={rows.length === 0}
            className="h-8 rounded-[7px] border border-[#d7b98d] bg-[#fff7eb] px-3 text-xs font-extrabold text-[#633f19] disabled:opacity-50"
          >
            Apply to all
          </button>
        </div>
      </div>

      <div className="grid min-w-[1200px] grid-cols-[0.95fr_1.05fr_0.78fr_0.85fr_0.65fr_0.6fr_0.55fr_1fr_0.75fr_1.1fr_0.45fr] gap-4 bg-wheat px-[18px] py-4 text-[13px] font-extrabold">
        <span>Source</span>
        <span>Merchant</span>
        <span>Date</span>
        <span>Category</span>
        <span>Total</span>
        <span>Tax</span>
        <span>Currency</span>
        <span>Notes</span>
        <span>Status</span>
        <span>Warnings</span>
        <span></span>
      </div>

      <div className="overflow-x-auto">
        {rows.length === 0 ? (
          <div className="border-t border-[#ecd7b8] px-[18px] py-6 text-sm text-[#684c2d]">
            No receipt rows yet. Upload receipts or load the sample output.
          </div>
        ) : null}
        {rows.map((row) => (
          <div
            key={row.id}
            onClick={() => onSelectRow(row.id)}
            className={`grid min-w-[1200px] grid-cols-[0.95fr_1.05fr_0.78fr_0.85fr_0.65fr_0.6fr_0.55fr_1fr_0.75fr_1.1fr_0.45fr] items-center gap-4 border-t border-[#ecd7b8] px-[18px] py-3 text-[13px] ${
              selectedRowId === row.id ? "bg-[#fff7eb]" : ""
            }`}
          >
            <span className="min-w-0 truncate px-1 py-1 text-[#684c2d]" title={row.sourceFilename}>
              {row.sourceFilename}
            </span>
            <input
              value={row.merchant}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "merchant", event.target.value)}
              className="min-w-0 rounded border border-transparent bg-transparent px-1 py-1 outline-none focus:border-[#d7b98d] focus:bg-white"
            />
            <input
              value={row.date}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "date", event.target.value)}
              className={fieldClass(row.date.trim().length === 0)}
            />
            <label className="relative">
              <select
                value={row.category}
                onFocus={() => onSelectRow(row.id)}
                onChange={(event) => onUpdateRow(row.id, "category", event.target.value)}
                className="w-full appearance-none rounded border border-transparent bg-transparent px-1 py-1 pr-5 outline-none focus:border-[#d7b98d] focus:bg-white"
              >
                {prototypeCategories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 top-1.5" size={14} />
            </label>
            <input
              value={formatMoney(row.total)}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "total", event.target.value)}
              className={fieldClass(row.total === null)}
            />
            <input
              value={formatMoney(row.tax)}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "tax", event.target.value)}
              className="min-w-0 rounded border border-transparent bg-transparent px-1 py-1 outline-none focus:border-[#d7b98d] focus:bg-white"
            />
            <input
              value={row.currency}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "currency", event.target.value.toUpperCase())}
              className="min-w-0 rounded border border-transparent bg-transparent px-1 py-1 outline-none focus:border-[#d7b98d] focus:bg-white"
            />
            <input
              value={row.notes}
              onFocus={() => onSelectRow(row.id)}
              onChange={(event) => onUpdateRow(row.id, "notes", event.target.value)}
              className="min-w-0 rounded border border-transparent bg-transparent px-1 py-1 outline-none focus:border-[#d7b98d] focus:bg-white"
            />
            <span className={row.status === "ready" ? "font-medium" : "font-bold text-rust"}>{formatStatus(row.status)}</span>
            <span className="min-w-0 truncate text-rust" title={row.warnings.join(" ")}>
              {row.warnings.join(" ")}
            </span>
            <button
              aria-label={`Delete ${row.merchant || row.sourceFilename}`}
              onClick={(event) => {
                event.stopPropagation();
                onDeleteRow(row.id);
              }}
              className="grid size-8 place-items-center rounded border border-[#d7b98d] text-[#633f19] transition hover:bg-[#fff7eb]"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function formatMoney(value: number | null) {
  return value === null ? "" : `$${value.toFixed(2)}`;
}

function formatStatus(status: ReceiptStatus) {
  if (status === "processing") return "Processing";
  if (status === "ready") return "Ready";
  if (status === "failed") return "Failed";
  return "Needs review";
}

function fieldClass(isMissing: boolean) {
  return `min-w-0 rounded border bg-transparent px-1 py-1 outline-none focus:border-[#d7b98d] focus:bg-white ${
    isMissing ? "border-rust/70 bg-[#fff7eb]" : "border-transparent"
  }`;
}
