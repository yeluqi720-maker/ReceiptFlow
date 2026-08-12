import "server-only";

import { supabaseRestRequest } from "@/lib/supabase/server";
import { deleteTemporaryReceiptFile, getSupabaseStorageConfig, supabaseStorageRequest } from "@/lib/storage/temp-files";

type StorageObject = {
  id?: string | null;
  name: string;
  created_at?: string | null;
  updated_at?: string | null;
  metadata?: unknown;
};

export type CleanupResult = {
  retentionHours: number;
  expiredSessionsMarked: number;
  oldExportSessionsDeleted: number;
  temporaryFilesDeleted: number;
};

export async function cleanupTemporaryData(now = new Date()): Promise<CleanupResult> {
  const retentionHours = getTempFileRetentionHours();
  const expiredSessionsMarked = await markExpiredExportSessions(now);
  const oldExportSessionsDeleted = await deleteOldExportSessions(now, retentionHours);
  const temporaryFilesDeleted = await deleteOldTemporaryFiles(now, retentionHours);

  return {
    retentionHours,
    expiredSessionsMarked,
    oldExportSessionsDeleted,
    temporaryFilesDeleted,
  };
}

export function getTempFileRetentionHours() {
  const parsed = Number(process.env.TEMP_FILE_RETENTION_HOURS || "24");
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 24;
}

async function markExpiredExportSessions(now: Date) {
  const rows = await supabaseRestRequest<{ id: string }[]>(`export_sessions?status=eq.pending&expires_at=lt.${now.toISOString()}&select=id`, {
    method: "PATCH",
    headers: {
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      status: "expired",
    }),
  });

  return rows?.length ?? 0;
}

async function deleteOldExportSessions(now: Date, retentionHours: number) {
  const cutoff = new Date(now.getTime() - retentionHours * 60 * 60 * 1000);
  const rows = await supabaseRestRequest<{ id: string }[]>(`export_sessions?expires_at=lt.${cutoff.toISOString()}&select=id`, {
    method: "DELETE",
    headers: {
      Prefer: "return=representation",
    },
  });

  return rows?.length ?? 0;
}

async function deleteOldTemporaryFiles(now: Date, retentionHours: number) {
  const cutoff = new Date(now.getTime() - retentionHours * 60 * 60 * 1000);
  const objects = await listStorageObjects("tmp");
  let deleted = 0;

  for (const object of objects) {
    const objectTime = object.updatedAt || object.createdAt;
    if (objectTime && objectTime.getTime() < cutoff.getTime()) {
      await deleteTemporaryReceiptFile(object.path);
      deleted += 1;
    }
  }

  return deleted;
}

async function listStorageObjects(prefix: string): Promise<{ path: string; createdAt?: Date; updatedAt?: Date }[]> {
  const config = getSupabaseStorageConfig();
  const response = await supabaseStorageRequest(config, `/object/list/${config.bucket}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      prefix,
      limit: 1000,
      offset: 0,
      sortBy: {
        column: "name",
        order: "asc",
      },
    }),
  });

  if (!response.ok) {
    throw new Error("Temporary file list failed.");
  }

  const objects = (await response.json()) as StorageObject[];
  const files: { path: string; createdAt?: Date; updatedAt?: Date }[] = [];

  for (const object of objects) {
    const path = `${prefix}/${object.name}`.replace(/^\/+/, "");
    if (object.id) {
      files.push({
        path,
        createdAt: parseStorageDate(object.created_at),
        updatedAt: parseStorageDate(object.updated_at),
      });
    } else {
      files.push(...(await listStorageObjects(path)));
    }
  }

  return files;
}

function parseStorageDate(value: string | null | undefined) {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}
