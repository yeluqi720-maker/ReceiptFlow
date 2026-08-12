import "server-only";

import { isPublicProductionRuntime } from "@/lib/config/public-ocr-gate";
import { supabaseRestRequest } from "@/lib/supabase/server";

export type RateLimitScope = "ip" | "email";
export type RateLimitAction = "upload" | "ocr" | "export";

type RateLimitInput = {
  key: string;
  scope: RateLimitScope;
  action: RateLimitAction;
  cost?: number;
};

type RateLimitRecord = {
  id: string;
  count: number;
  window_start: string;
  window_end: string;
};

type RateLimitRule = {
  limit: number;
  windowMs: number;
};

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: string;
  skipped?: boolean;
};

const hour = 60 * 60 * 1000;
const day = 24 * hour;

const rateLimitRules: Record<RateLimitScope, Record<RateLimitAction, RateLimitRule>> = {
  ip: {
    upload: { limit: 50, windowMs: hour },
    ocr: { limit: 30, windowMs: hour },
    export: { limit: 100, windowMs: hour },
  },
  email: {
    upload: { limit: 50, windowMs: 30 * day },
    ocr: { limit: 20, windowMs: 30 * day },
    export: { limit: 50, windowMs: 30 * day },
  },
};

export async function enforceRateLimit(input: RateLimitInput): Promise<RateLimitResult> {
  const normalizedKey = input.key.trim().toLowerCase();
  const cost = Math.max(1, input.cost ?? 1);
  const rule = rateLimitRules[input.scope][input.action];
  const windowStart = getWindowStart(new Date(), rule.windowMs);
  const windowEnd = new Date(windowStart.getTime() + rule.windowMs);

  if (!normalizedKey) {
    return {
      allowed: false,
      limit: rule.limit,
      remaining: 0,
      resetAt: windowEnd.toISOString(),
    };
  }

  try {
    const existing = await getRateLimitRecord(normalizedKey, input.scope, input.action, windowStart);
    if (!existing) {
      await createRateLimitRecord(normalizedKey, input.scope, input.action, cost, windowStart, windowEnd);
      return {
        allowed: cost <= rule.limit,
        limit: rule.limit,
        remaining: Math.max(0, rule.limit - cost),
        resetAt: windowEnd.toISOString(),
      };
    }

    const nextCount = existing.count + cost;
    if (nextCount > rule.limit) {
      return {
        allowed: false,
        limit: rule.limit,
        remaining: 0,
        resetAt: existing.window_end,
      };
    }

    await updateRateLimitRecord(existing.id, nextCount);
    return {
      allowed: true,
      limit: rule.limit,
      remaining: rule.limit - nextCount,
      resetAt: existing.window_end,
    };
  } catch (error) {
    if (isPublicProductionRuntime()) {
      throw error;
    }

    return {
      allowed: true,
      limit: rule.limit,
      remaining: rule.limit,
      resetAt: windowEnd.toISOString(),
      skipped: true,
    };
  }
}

export function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || request.headers.get("x-real-ip") || "local";
}

export function rateLimitError(message = "Too many requests. Try again later.") {
  return Response.json({ error: { code: "rate_limited", message } }, { status: 429 });
}

async function getRateLimitRecord(key: string, scope: RateLimitScope, action: RateLimitAction, windowStart: Date) {
  const query = new URLSearchParams({
    key: `eq.${key}`,
    scope: `eq.${scope}`,
    action: `eq.${action}`,
    window_start: `eq.${windowStart.toISOString()}`,
    select: "id,count,window_start,window_end",
  });
  const rows = await supabaseRestRequest<RateLimitRecord[]>(`rate_limits?${query.toString()}`);
  return rows[0] ?? null;
}

async function createRateLimitRecord(
  key: string,
  scope: RateLimitScope,
  action: RateLimitAction,
  count: number,
  windowStart: Date,
  windowEnd: Date,
) {
  await supabaseRestRequest<null>("rate_limits", {
    method: "POST",
    body: JSON.stringify({
      key,
      scope,
      action,
      count,
      window_start: windowStart.toISOString(),
      window_end: windowEnd.toISOString(),
    }),
  });
}

async function updateRateLimitRecord(id: string, count: number) {
  await supabaseRestRequest<null>(`rate_limits?id=eq.${id}`, {
    method: "PATCH",
    body: JSON.stringify({
      count,
      updated_at: new Date().toISOString(),
    }),
  });
}

function getWindowStart(now: Date, windowMs: number) {
  return new Date(Math.floor(now.getTime() / windowMs) * windowMs);
}
