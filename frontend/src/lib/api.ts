"use client";

import { useCallback, useEffect, useState } from "react";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, options: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, ...init } = options;
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(json);
  }

  const response = await fetch(`/api${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    // Sesi habis: kembali ke login (kecuali saat memang sedang login).
    if (response.status === 401 && !path.startsWith("/auth/")) window.location.href = "/login";
    const fields = Object.fromEntries(
      Object.entries((body.errors ?? {}) as Record<string, string[]>).map(([key, value]) => [key, value[0]]),
    );
    const message =
      response.status === 429 ? "Terlalu banyak percobaan. Tunggu satu menit lalu coba lagi." : body.message;
    throw new ApiError(message ?? "Terjadi kesalahan. Coba lagi.", response.status, fields);
  }

  return body as T;
}

/** GET sederhana dengan status loading dan muat ulang. */
export function useApi<T>(path: string) {
  const [state, setState] = useState<{ path?: string; data?: T; error?: ApiError }>({});
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;
    api<T>(path).then(
      (data) => !cancelled && setState({ path, data }),
      (error: ApiError) => !cancelled && setState({ path, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data: state.data, error: state.error, loading: state.path !== path, reload };
}
