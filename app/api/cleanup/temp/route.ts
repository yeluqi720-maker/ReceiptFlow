import { cleanupTemporaryData } from "@/lib/storage/cleanup";

export const runtime = "nodejs";

export async function GET(request: Request) {
  return handleCleanup(request);
}

export async function POST(request: Request) {
  return handleCleanup(request);
}

async function handleCleanup(request: Request) {
  const secrets = [process.env.CLEANUP_SECRET, process.env.CRON_SECRET].filter((value): value is string => Boolean(value));
  if (!process.env.CLEANUP_SECRET) {
    return errorResponse("cleanup_not_configured", "Cleanup route is not configured. Set CLEANUP_SECRET on the server.", 503);
  }

  if (!isAuthorized(request, secrets)) {
    return errorResponse("unauthorized", "Cleanup is protected.", 401);
  }

  try {
    const result = await cleanupTemporaryData();
    return Response.json({ ok: true, result });
  } catch {
    return errorResponse("cleanup_failed", "Temporary cleanup failed. Check server configuration and retry.", 500);
  }
}

function isAuthorized(request: Request, secrets: string[]) {
  const authorization = request.headers.get("Authorization");
  const headerSecret = request.headers.get("x-cleanup-secret");

  return secrets.some((secret) => authorization === `Bearer ${secret}` || headerSecret === secret);
}

function errorResponse(code: string, message: string, status: number) {
  return Response.json({ error: { code, message } }, { status });
}
