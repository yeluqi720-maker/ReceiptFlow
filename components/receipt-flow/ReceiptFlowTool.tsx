"use client";

import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { EmailGateModal } from "@/components/receipt-flow/EmailGateModal";
import { ExportBar } from "@/components/receipt-flow/ExportBar";
import { ReceiptPreview } from "@/components/receipt-flow/ReceiptPreview";
import { ReceiptReviewTable } from "@/components/receipt-flow/ReceiptReviewTable";
import { TrustStrip } from "@/components/receipt-flow/TrustStrip";
import { UploadPanel } from "@/components/receipt-flow/UploadPanel";
import { receiptRowsToExportRows } from "@/lib/export/csv";
import { prototypeSampleRows } from "@/lib/receipt-flow/constants";
import { validateReceiptFiles } from "@/lib/validation/files";
import type { ExportFormat, ReceiptRow, UploadFileItem } from "@/types/receipt";

type ReceiptFlowToolProps = {
  headline?: string;
  subcopy?: string;
  initialFormat?: ExportFormat;
};

export function ReceiptFlowTool({
  headline = "Clean up tax-season receipts.",
  subcopy = "Turn a stack of small-business receipts into an editable expense sheet with dates, totals, sales tax, and categories already filled in.",
  initialFormat = "CSV",
}: ReceiptFlowToolProps) {
  const [rows, setRows] = useState<ReceiptRow[]>(prototypeSampleRows);
  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("Start without an account. Enter email only when exporting.");
  const [uploadItems, setUploadItems] = useState<UploadFileItem[]>([]);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(prototypeSampleRows[0]?.id ?? null);
  const [isExporting, setIsExporting] = useState(false);
  const [lead, setLead] = useState<{ id: string; email: string; exportFormat: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const sessionIdRef = useRef("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const exportStatus = params.get("exportStatus");
    const spreadsheetUrl = params.get("spreadsheetUrl");
    const exportError = params.get("exportError");

    if (exportStatus === "success" && spreadsheetUrl) {
      setNotice(`Google Sheet created: ${spreadsheetUrl}`);
      window.history.replaceState(null, "", window.location.pathname);
    }

    if (exportStatus === "failed" && exportError) {
      setNotice(`Google Sheets export failed (${exportError}). CSV and Excel exports are still available.`);
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  const totals = useMemo(() => {
    const amount = rows.reduce((sum, row) => sum + (row.total ?? 0), 0);
    const tax = rows.reduce((sum, row) => sum + (row.tax ?? 0), 0);
    return {
      amount: Math.round(amount),
      tax: Math.round(tax),
      fixed: rows.filter((row) => row.status === "ready").length,
    };
  }, [rows]);

  const selectedRow = useMemo(() => rows.find((row) => row.id === selectedRowId) ?? rows[0] ?? null, [rows, selectedRowId]);

  async function loadFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;

    const validation = validateReceiptFiles(files);
    const tooManyFiles = validation.rejectedFiles.some((rejection) => rejection.code === "too_many_files");
    const errorMessages = Array.from(new Set(validation.rejectedFiles.map((rejection) => rejection.message)));
    const rejectedItems: UploadFileItem[] = validation.rejectedFiles.map((rejection, index) => ({
      id: `rejected-${Date.now()}-${index}`,
      filename: rejection.file.name,
      status: "rejected",
      reason: rejection.message,
    }));

    if (tooManyFiles) {
      setUploadItems(rejectedItems);
      setNotice(errorMessages.join(" "));
      event.target.value = "";
      return;
    }

    if (!validation.acceptedFiles.length) {
      setUploadItems(rejectedItems);
      setNotice(errorMessages.join(" "));
      event.target.value = "";
      return;
    }

    const queuedRows = validation.acceptedFiles.map((file, index) => ({
      id: `queued-${Date.now()}-${index}`,
      sourceFilename: file.name,
      merchant: file.name.replace(/\.[^.]+$/, "").slice(0, 24) || "Uploaded receipt",
      date: "",
      category: "Other",
      total: null,
      tax: null,
      currency: "USD",
      notes: "",
      status: "processing",
      warnings: [],
    })) satisfies ReceiptRow[];

    setRows(queuedRows);
    setSelectedRowId(queuedRows[0]?.id ?? null);
    const acceptedItems = validation.acceptedFiles.map((file, index) => ({
      id: `accepted-${Date.now()}-${index}`,
      filename: file.name,
      status: "queued" as const,
    }));
    setUploadItems([...acceptedItems, ...rejectedItems]);

    const formData = new FormData();
    validation.acceptedFiles.forEach((file) => formData.append("files", file));
    formData.append("sessionId", getSessionId());

    setNotice(`${validation.acceptedFiles.length} file${validation.acceptedFiles.length === 1 ? "" : "s"} queued. Processing OCR.`);
    setUploadItems([
      ...acceptedItems.map((item) => ({
        ...item,
        status: "validating" as const,
      })),
      ...rejectedItems,
    ]);

    try {
      const response = await fetch("/api/ocr/extract", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: { message?: string } };
        throw new Error(payload.error?.message ?? "Receipt extraction failed.");
      }

      const payload = (await response.json()) as { rows: ReceiptRow[] };
      const nextRows = payload.rows;

      setRows(nextRows);
      setSelectedRowId(nextRows[0]?.id ?? null);
      setUploadItems([
        ...payload.rows.map((row) => ({
          id: row.id,
          filename: row.sourceFilename,
          status: row.status === "failed" ? ("rejected" as const) : ("ready" as const),
          reason: row.status === "failed" ? row.warnings[0] : undefined,
        })),
        ...rejectedItems,
      ]);
      const needsReviewCount = payload.rows.filter((row) => row.status === "needs_review").length;
      const failedCount = payload.rows.filter((row) => row.status === "failed").length;
      const statusNotice = [
        `${nextRows.length} OCR row${nextRows.length === 1 ? "" : "s"} ready for review.`,
        needsReviewCount ? `${needsReviewCount} need review.` : "",
        failedCount ? `${failedCount} failed but remain editable.` : "",
        errorMessages.length ? errorMessages.join(" ") : "",
      ]
        .filter(Boolean)
        .join(" ");
      setNotice(statusNotice);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Receipt extraction failed.";
      setRows(
        queuedRows.map((row) => ({
          ...row,
          status: "failed",
          warnings: [message],
        })),
      );
      setSelectedRowId(queuedRows[0]?.id ?? null);
      setUploadItems([
        ...validation.acceptedFiles.map((file, index) => ({
          id: `failed-${Date.now()}-${index}`,
          filename: file.name,
          status: "rejected" as const,
          reason: message,
        })),
        ...rejectedItems,
      ]);
      setNotice(message);
    }

    event.target.value = "";
  }

  function updateRow(id: string, key: keyof ReceiptRow, value: string) {
    setRows((current) =>
      current.map((row) =>
        row.id === id
          ? updateCanonicalRowField(row, key, value)
          : row,
      ),
    );
  }

  function deleteRow(id: string) {
    setRows((current) => {
      const nextRows = current.filter((row) => row.id !== id);
      if (selectedRowId === id) {
        setSelectedRowId(nextRows[0]?.id ?? null);
      }
      return nextRows;
    });
  }

  function batchUpdateCategory(category: string) {
    setRows((current) => current.map((row) => ({ ...row, category })));
  }

  function updateCanonicalRowField(row: ReceiptRow, key: keyof ReceiptRow, value: string): ReceiptRow {
    const nextRow = {
      ...row,
      [key]: key === "total" || key === "tax" ? parseMoney(value) : value,
    };

    if ((key === "total" && nextRow.total === null) || (key === "date" && value.trim().length === 0)) {
      return { ...nextRow, status: "needs_review" };
    }

    if ((key === "total" || key === "date") && nextRow.status === "needs_review" && nextRow.total !== null && nextRow.date) {
      return { ...nextRow, status: "ready", warnings: [] };
    }

    return nextRow;
  }

  function parseMoney(value: string) {
    const parsed = Number(value.replace(/[^0-9.-]/g, ""));
    return Number.isFinite(parsed) ? parsed : null;
  }

  async function submitEmail() {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice("Enter a valid email to unlock the export.");
      return;
    }

    if (rows.length === 0) {
      setNotice("Add at least one receipt row before exporting.");
      return;
    }

    setIsExporting(true);
    setNotice(`Saving export request for ${email}.`);

    try {
      const exportRows = receiptRowsToExportRows(rows);
      const apiExportFormat = formatToApiExportFormat(format);
      const leadPayload = await ensureLead(apiExportFormat);

      if (format === "Sheets") {
        setNotice(`Preparing secure Google Sheets session for ${email}.`);
        const sessionResponse = await fetch("/api/export/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            leadId: leadPayload.leadId,
            sessionId: getSessionId(),
            exportFormat: "google_sheets",
            rows: exportRows,
          }),
        });

        if (!sessionResponse.ok) {
          const payload = (await sessionResponse.json()) as { error?: { message?: string } };
          throw new Error(payload.error?.message ?? "Could not start Google Sheets export. Choose CSV or Excel instead.");
        }

        const sessionPayload = (await sessionResponse.json()) as { exportSessionId: string; expiresAt: string };
        const oauthStartUrl = `/api/google/oauth/start?exportSessionId=${encodeURIComponent(sessionPayload.exportSessionId)}&email=${encodeURIComponent(email)}`;
        const oauthStartResponse = await fetch(oauthStartUrl, {
          method: "GET",
          redirect: "manual",
        });

        if (oauthStartResponse.type !== "opaqueredirect" && !isRedirectStatus(oauthStartResponse.status)) {
          const payload = (await oauthStartResponse.json()) as { error?: { message?: string } };
          throw new Error(payload.error?.message ?? "Google OAuth could not start. Choose CSV or Excel instead.");
        }

        setNotice("Redirecting to Google to create your spreadsheet.");
        window.location.assign(oauthStartUrl);
        return;
      }

      setNotice(`Preparing ${format} export for ${email}.`);
      const endpoint = format === "CSV" ? "/api/export/csv" : "/api/export/xlsx";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          leadId: leadPayload.leadId,
          sessionId: getSessionId(),
          rows: exportRows,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: { message?: string } };
        throw new Error(payload.error?.message ?? "Export failed. Try again.");
      }

      const blob = await response.blob();
      const disposition = response.headers.get("Content-Disposition");
      const filename = parseDownloadFilename(disposition) ?? `receiptflow-receipts.${format === "CSV" ? "csv" : "xlsx"}`;
      downloadBlob(blob, filename);

      setEmailOpen(false);
      setNotice(`${format} export downloaded for ${email}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Export failed. Try again.";
      setNotice(message);
    } finally {
      setIsExporting(false);
    }
  }

  async function ensureLead(apiExportFormat: string) {
    const normalizedEmail = email.trim().toLowerCase();
    if (lead?.email === normalizedEmail && lead.exportFormat === apiExportFormat) {
      return { leadId: lead.id, exportUnlocked: true as const };
    }

    const leadResponse = await fetch("/api/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        exportFormat: apiExportFormat,
        receiptCount: rows.length,
        sessionId: getSessionId(),
        referrer: document.referrer || undefined,
      }),
    });

    if (!leadResponse.ok) {
      const payload = (await leadResponse.json()) as { error?: { message?: string } };
      throw new Error(payload.error?.message ?? "Could not unlock export. Try again.");
    }

    const leadPayload = (await leadResponse.json()) as { leadId: string; exportUnlocked: true };
    setLead({ id: leadPayload.leadId, email: normalizedEmail, exportFormat: apiExportFormat });

    return leadPayload;
  }

  function formatToApiExportFormat(selectedFormat: ExportFormat) {
    if (selectedFormat === "CSV") return "csv";
    if (selectedFormat === "Excel") return "xlsx";
    return "google_sheets";
  }

  function parseDownloadFilename(contentDisposition: string | null) {
    if (!contentDisposition) return null;
    const match = /filename="([^"]+)"/.exec(contentDisposition);
    return match?.[1] ?? null;
  }

  function isRedirectStatus(status: number) {
    return status === 301 || status === 302 || status === 303 || status === 307 || status === 308;
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function getSessionId() {
    if (!sessionIdRef.current) {
      sessionIdRef.current = crypto.randomUUID();
    }

    return sessionIdRef.current;
  }

  return (
    <main className="paper-grid min-h-screen overflow-hidden bg-paper text-ink">
      <header className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-14">
        <div className="flex items-center gap-3 text-xl font-extrabold">
          <div className="grid size-8 place-items-center rounded-[7px] bg-rust text-base font-extrabold text-white">R</div>
          ReceiptFlow
        </div>
        <nav className="hidden items-center gap-7 text-sm font-medium md:flex">
          <a href="#tool" className="hover:text-rust">Upload</a>
          <a href="#preview" className="hover:text-rust">Examples</a>
          <a href="#privacy" className="hover:text-rust">Privacy</a>
          <button className="h-[42px] rounded-[7px] border border-[#d7b98d] bg-[#fff7eb] px-5 font-bold text-[#633f19]">
            No login
          </button>
        </nav>
      </header>

      <section id="tool" className="mx-auto grid min-h-[calc(100vh-72px)] max-w-[1440px] gap-10 px-6 pb-16 pt-10 sm:px-10 lg:grid-cols-[0.92fr_1.08fr] lg:px-14 lg:pt-12">
        <div>
          <h1 className="max-w-[650px] text-[52px] font-black leading-[0.98] tracking-normal sm:text-[64px] lg:text-[62px]">
            {headline}
          </h1>
          <p className="mt-7 max-w-[520px] text-[18px] leading-[1.55]">
            {subcopy}
          </p>

          <div id="privacy" className="mt-7 flex flex-wrap gap-3 text-[13px]">
            <span className="rounded-full border border-[#d7b98d] bg-[#fff7eb] px-3 py-2 text-[#633f19]">
              Built for US receipts
            </span>
            <span className="rounded-full border border-[#d7b98d] bg-[#fff7eb] px-3 py-2 text-[#633f19]">
              Review before export
            </span>
            <span className="rounded-full border border-[#d7b98d] bg-[#fff7eb] px-3 py-2 text-[#633f19]">
              20 free receipts
            </span>
          </div>

          <UploadPanel
            inputRef={inputRef}
            notice={notice}
            uploadItems={uploadItems}
            onFilesSelected={loadFiles}
            onLoadSample={() => {
              setRows(prototypeSampleRows);
              setUploadItems([]);
              setSelectedRowId(prototypeSampleRows[0]?.id ?? null);
              setNotice("Sample receipt data loaded. Edit any cell before export.");
            }}
          />
        </div>

        <section id="preview" className="self-start overflow-hidden rounded-[8px] border border-line bg-[#fffdf8]">
          <div className="flex items-center justify-between px-4 py-[18px] sm:px-[18px]">
            <h2 className="text-[15px] font-extrabold">March expense cleanup</h2>
            <span className="rounded-full bg-rust px-3 py-1.5 text-xs font-extrabold text-white">{totals.fixed} fixed</span>
          </div>

          <ReceiptReviewTable
            rows={rows}
            selectedRowId={selectedRow?.id ?? null}
            onSelectRow={setSelectedRowId}
            onUpdateRow={updateRow}
            onDeleteRow={deleteRow}
            onBatchCategory={batchUpdateCategory}
          />
          <ReceiptPreview totalAmount={totals.amount} totalTax={totals.tax} format={format} selectedRow={selectedRow} />
          <ExportBar format={format} isExporting={isExporting} onFormatChange={setFormat} onOpenEmail={() => setEmailOpen(true)} />
        </section>
      </section>

      <TrustStrip />

      {emailOpen ? (
        <EmailGateModal
          email={email}
          format={format}
          onClose={() => setEmailOpen(false)}
          onEmailChange={setEmail}
          isSubmitting={isExporting}
          onSubmit={submitEmail}
        />
      ) : null}
    </main>
  );
}
