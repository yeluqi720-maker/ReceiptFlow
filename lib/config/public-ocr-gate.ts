import "server-only";

export type PublicOcrGateIssueCode =
  | "supabase_missing"
  | "storage_missing"
  | "cleanup_secret_missing"
  | "openai_missing"
  | "openai_model_missing"
  | "openai_provider_not_enabled";

export type PublicOcrGateStatus = {
  isPublicProduction: boolean;
  allowed: boolean;
  issues: PublicOcrGateIssueCode[];
};

export function isPublicProductionRuntime(env: NodeJS.ProcessEnv = process.env) {
  return env.NODE_ENV === "production" || env.VERCEL_ENV === "production";
}

export function getPublicOcrGateStatus(env: NodeJS.ProcessEnv = process.env): PublicOcrGateStatus {
  const isPublicProduction = isPublicProductionRuntime(env);
  const issues: PublicOcrGateIssueCode[] = [];

  if (!isPublicProduction) {
    return {
      isPublicProduction,
      allowed: true,
      issues,
    };
  }

  if (!(env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL) || !env.SUPABASE_SERVICE_ROLE_KEY) {
    issues.push("supabase_missing");
  }

  if (!env.SUPABASE_STORAGE_BUCKET) {
    issues.push("storage_missing");
  }

  if (!env.CLEANUP_SECRET) {
    issues.push("cleanup_secret_missing");
  }

  if (!env.OPENAI_API_KEY) {
    issues.push("openai_missing");
  }

  if (!env.OPENAI_RECEIPT_MODEL || env.OPENAI_RECEIPT_MODEL === "configure-a-vision-capable-model-before-production") {
    issues.push("openai_model_missing");
  }

  if (env.OCR_PROVIDER !== "openai") {
    issues.push("openai_provider_not_enabled");
  }

  return {
    isPublicProduction,
    allowed: issues.length === 0,
    issues,
  };
}

export function publicOcrGateError() {
  return Response.json(
    {
      error: {
        code: "public_ocr_not_configured",
        message: "Public OCR is not enabled until Supabase, rate limiting, cleanup, and OpenAI OCR are configured on the server.",
      },
    },
    { status: 503 },
  );
}
