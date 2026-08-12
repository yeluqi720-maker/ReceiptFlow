import "server-only";

import { randomUUID } from "crypto";
import { getSupabaseServerConfig } from "@/lib/supabase/server";

type TemporaryFileUploadInput = {
  file: File;
  sessionId: string;
};

export type TemporaryFileRecord = {
  bucket: string;
  path: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
};

export type SupabaseStorageConfig = {
  url: string;
  serviceRoleKey: string;
  bucket: string;
};

export async function uploadTemporaryReceiptFile({ file, sessionId }: TemporaryFileUploadInput): Promise<TemporaryFileRecord> {
  const config = getSupabaseStorageConfig();
  const path = buildTemporaryFilePath(sessionId, file.name);
  const response = await supabaseStorageRequest(config, `/object/${config.bucket}/${path}`, {
    method: "POST",
    headers: {
      "Content-Type": file.type || "application/octet-stream",
      "x-upsert": "false",
    },
    body: Buffer.from(await file.arrayBuffer()),
  });

  if (!response.ok) {
    throw new Error("Temporary file upload failed.");
  }

  return {
    bucket: config.bucket,
    path,
    filename: file.name,
    mimeType: file.type || "application/octet-stream",
    sizeBytes: file.size,
  };
}

export async function downloadTemporaryReceiptFile(path: string) {
  const config = getSupabaseStorageConfig();
  const response = await supabaseStorageRequest(config, `/object/${config.bucket}/${encodeStoragePath(path)}`, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error("Temporary file download failed.");
  }

  return Buffer.from(await response.arrayBuffer());
}

export async function deleteTemporaryReceiptFile(path: string) {
  const config = getSupabaseStorageConfig();
  const response = await supabaseStorageRequest(config, `/object/${config.bucket}`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prefixes: [path],
    }),
  });

  if (!response.ok) {
    throw new Error("Temporary file delete failed.");
  }
}

export function buildTemporaryFilePath(sessionId: string, filename: string) {
  const safeSessionId = sanitizePathSegment(sessionId) || randomUUID();
  const safeFilename = sanitizePathSegment(filename) || "receipt";
  const datePrefix = new Date().toISOString().slice(0, 10);

  return `tmp/${datePrefix}/${safeSessionId}/${randomUUID()}-${safeFilename}`;
}

export function getSupabaseStorageConfig(): SupabaseStorageConfig {
  const serverConfig = getSupabaseServerConfig();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET;

  if (!bucket) {
    throw new Error("Supabase storage is not configured. Set SUPABASE_STORAGE_BUCKET.");
  }

  return {
    ...serverConfig,
    bucket,
  };
}

export function supabaseStorageRequest(config: SupabaseStorageConfig, path: string, options: RequestInit) {
  const headers = new Headers(options.headers);
  headers.set("apikey", config.serviceRoleKey);
  headers.set("Authorization", `Bearer ${config.serviceRoleKey}`);

  return fetch(`${config.url}/storage/v1${path}`, {
    ...options,
    headers,
  });
}

function sanitizePathSegment(value: string) {
  return value
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function encodeStoragePath(path: string) {
  return path.split("/").map(encodeURIComponent).join("/");
}
