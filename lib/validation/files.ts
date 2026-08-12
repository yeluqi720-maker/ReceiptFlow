export const ACCEPTED_RECEIPT_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".pdf"] as const;
export const ACCEPTED_RECEIPT_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;
export const MAX_RECEIPT_FILES_PER_BATCH = 10;
export const MAX_RECEIPT_FILE_BYTES = 10 * 1024 * 1024;

export type FileValidationErrorCode =
  | "unsupported_file_type"
  | "file_too_large"
  | "too_many_files"
  | "empty_file";

export type RejectedReceiptFile = {
  file: File;
  code: FileValidationErrorCode;
  message: string;
};

export type ReceiptFileValidationResult = {
  acceptedFiles: File[];
  rejectedFiles: RejectedReceiptFile[];
};

export function validateReceiptFiles(files: File[]): ReceiptFileValidationResult {
  const acceptedFiles: File[] = [];
  const rejectedFiles: RejectedReceiptFile[] = [];
  const batchOverflow = Math.max(files.length - MAX_RECEIPT_FILES_PER_BATCH, 0);

  files.forEach((file, index) => {
    if (index >= MAX_RECEIPT_FILES_PER_BATCH) {
      rejectedFiles.push({
        file,
        code: "too_many_files",
        message: `Upload up to ${MAX_RECEIPT_FILES_PER_BATCH} files at a time.`,
      });
      return;
    }

    const fileError = validateSingleReceiptFile(file);

    if (fileError) {
      rejectedFiles.push(fileError);
      return;
    }

    acceptedFiles.push(file);
  });

  if (batchOverflow > 0 && rejectedFiles.every((rejection) => rejection.code !== "too_many_files")) {
    const overflowFiles = files.slice(MAX_RECEIPT_FILES_PER_BATCH);
    overflowFiles.forEach((file) =>
      rejectedFiles.push({
        file,
        code: "too_many_files",
        message: `Upload up to ${MAX_RECEIPT_FILES_PER_BATCH} files at a time.`,
      }),
    );
  }

  return { acceptedFiles, rejectedFiles };
}

export function validateSingleReceiptFile(file: File): RejectedReceiptFile | null {
  if (file.size === 0) {
    return {
      file,
      code: "empty_file",
      message: "This file is empty. Upload a receipt image or PDF.",
    };
  }

  if (file.size > MAX_RECEIPT_FILE_BYTES) {
    return {
      file,
      code: "file_too_large",
      message: "Each receipt file must be 10 MB or smaller.",
    };
  }

  if (!hasAcceptedExtension(file.name) || !hasAcceptedMimeType(file.type)) {
    return {
      file,
      code: "unsupported_file_type",
      message: "Upload JPG, PNG, WEBP, or PDF receipts.",
    };
  }

  return null;
}

export function hasAcceptedExtension(filename: string) {
  const lowerName = filename.toLowerCase();
  return ACCEPTED_RECEIPT_EXTENSIONS.some((extension) => lowerName.endsWith(extension));
}

export function hasAcceptedMimeType(mimeType: string) {
  return mimeType.length === 0 || ACCEPTED_RECEIPT_MIME_TYPES.includes(mimeType as (typeof ACCEPTED_RECEIPT_MIME_TYPES)[number]);
}
