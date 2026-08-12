"use client";

import { ChangeEvent, RefObject } from "react";
import { ReceiptText, Upload } from "lucide-react";
import type { UploadFileItem } from "@/types/receipt";

type UploadPanelProps = {
  notice: string;
  inputRef: RefObject<HTMLInputElement | null>;
  uploadItems: UploadFileItem[];
  onFilesSelected: (event: ChangeEvent<HTMLInputElement>) => void;
  onLoadSample: () => void;
};

export function UploadPanel({ notice, inputRef, uploadItems, onFilesSelected, onLoadSample }: UploadPanelProps) {
  return (
    <section id="tool" className="mt-9 rounded-[8px] border border-dashed border-[#b88447] bg-[#fffdf8]/90 p-7 sm:p-8">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-[24px] font-extrabold">Upload your receipt stack</h2>
          <p className="mt-3 text-[14px] leading-6">{notice}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              className="hidden"
              onChange={onFilesSelected}
            />
            <button
              onClick={() => inputRef.current?.click()}
              className="inline-flex h-[42px] items-center gap-2 rounded-[7px] bg-rust px-5 text-sm font-extrabold text-white transition hover:bg-[#9e2f2a]"
            >
              <Upload size={17} />
              Upload receipts
            </button>
            <button
              onClick={onLoadSample}
              className="inline-flex h-[42px] items-center gap-2 rounded-[7px] border border-[#d7b98d] bg-[#fff7eb] px-5 text-sm font-extrabold text-[#633f19] transition hover:bg-[#f6e8d1]"
            >
              <ReceiptText size={17} />
              View output
            </button>
          </div>
          {uploadItems.length ? (
            <div className="mt-5 grid gap-2 text-[12px]">
              {uploadItems.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#ecd7b8] bg-[#fff7eb] px-3 py-2"
                >
                  <span className="min-w-0 truncate font-bold text-[#633f19]">{item.filename}</span>
                  <span className={item.status === "rejected" ? "font-extrabold text-rust" : "font-extrabold text-[#633f19]"}>
                    {formatUploadStatus(item)}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

function formatUploadStatus(item: UploadFileItem) {
  if (item.status === "rejected") {
    return item.reason ? `Rejected: ${item.reason}` : "Rejected";
  }

  if (item.status === "validating") return "Validating";
  if (item.status === "queued") return "Queued";
  return "Ready";
}
