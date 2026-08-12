"use client";

import { Mail } from "lucide-react";
import type { ExportFormat } from "@/types/receipt";

type ExportBarProps = {
  format: ExportFormat;
  isExporting?: boolean;
  onFormatChange: (format: ExportFormat) => void;
  onOpenEmail: () => void;
};

const exportFormats: ExportFormat[] = ["CSV", "Excel", "Sheets"];

export function ExportBar({ format, isExporting = false, onFormatChange, onOpenEmail }: ExportBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ecd7b8] px-[18px] py-4">
      <div className="flex overflow-hidden rounded-[8px] border border-[#d7b98d] text-[13px]">
        {exportFormats.map((item) => (
          <button
            key={item}
            onClick={() => onFormatChange(item)}
            className={`h-9 border-r border-[#d7b98d] px-3 last:border-r-0 ${
              format === item ? "bg-[#f6e8d1] font-extrabold text-[#633f19]" : "bg-[#fffdf8]"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <button
        onClick={onOpenEmail}
        disabled={isExporting}
        className="inline-flex h-[42px] items-center gap-2 rounded-[7px] bg-rust px-5 text-sm font-extrabold text-white transition hover:bg-[#9e2f2a] disabled:cursor-not-allowed disabled:opacity-70"
      >
        <Mail size={17} />
        {isExporting ? "Preparing export" : "Send export link"}
      </button>
    </div>
  );
}
