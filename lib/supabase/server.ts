import "server-only";

type SupabaseRequestOptions = Omit<RequestInit, "headers"> & {
  headers?: HeadersInit;
};

export type SupabaseServerConfig = {
  url: string;
  serviceRoleKey: string;
};

export function getSupabaseServerConfig(): SupabaseServerConfig {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error("Supabase server environment is not configured. Set SUPABASE_URL or NEXT_PUBLIC_SUPABASE_URL, and SUPABASE_SERVICE_ROLE_KEY.");
  }

  return {
    url: url.replace(/\/$/, ""),
    serviceRoleKey,
  };
}

export async function supabaseRestRequest<TResponse>(path: string, options: SupabaseRequestOptions = {}) {
  const config = getSupabaseServerConfig();
  const endpoint = new URL(`/rest/v1/${path.replace(/^\/+/, "")}`, config.url);
  const headers = new Headers(options.headers);

  headers.set("apikey", config.serviceRoleKey);
  headers.set("Authorization", `Bearer ${config.serviceRoleKey}`);

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Supabase request failed with ${response.status}: ${message}`);
  }

  if (response.status === 204) {
    return null as TResponse;
  }

  const text = await response.text();
  if (!text) {
    return null as TResponse;
  }

  return JSON.parse(text) as TResponse;
}
