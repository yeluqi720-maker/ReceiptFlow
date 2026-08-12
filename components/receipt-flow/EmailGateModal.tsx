"use client";

import { Check, X } from "lucide-react";
import type { ExportFormat } from "@/types/receipt";

type EmailGateModalProps = {
  email: string;
  format: ExportFormat;
  onEmailChange: (email: string) => void;
  onClose: () => void;
  onSubmit: () => void | Promise<void>;
  isSubmitting?: boolean;
};

export function EmailGateModal({ email, format, onEmailChange, onClose, onSubmit, isSubmitting = false }: EmailGateModalProps) {
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-[#17202a]/35 px-5">
      <div className="w-full max-w-[440px] rounded-[8px] border border-line bg-[#fffdf8] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold">Export your {format} file</h2>
            <p className="mt-2 text-sm leading-6 text-[#684c2d]">
              Enter email to unlock this export. No ReceiptFlow account is created.
            </p>
          </div>
          <button
            aria-label="Close email dialog"
            onClick={onClose}
            className="grid size-8 place-items-center rounded border border-[#d7b98d] text-[#633f19]"
          >
            <X size={16} />
          </button>
        </div>
        <input
          value={email}
          onChange={(event) => onEmailChange(event.target.value)}
          placeholder="you@company.com"
          className="mt-5 h-12 w-full rounded-[7px] border border-[#d7b98d] bg-white px-4 outline-none focus:border-rust"
        />
        <button
          onClick={onSubmit}
          disabled={isSubmitting}
          className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[7px] bg-rust text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          <Check size={17} />
          {isSubmitting ? "Preparing export" : "Unlock export"}
        </button>
      </div>
    </div>
  );
}
