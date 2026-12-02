/** Fetch wrapper for the dashboard APIs. Never throws: failures come back as { ok: false, message }. */

export type ApiFailure = { ok: false; status: number; code?: string; message: string; errors?: Record<string, string>; [key: string]: unknown };
export type ApiResult<T> = ({ ok: true } & T) | ApiFailure;

export async function call<T>(url: string, init?: RequestInit): Promise<ApiResult<T>> {
  try {
    const res = await fetch(url, { cache: "no-store", credentials: "same-origin", ...init });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.success !== false) return { ok: true, ...(body as T) };
    return { ...body, ok: false, status: res.status, code: body.code, message: body.message || "Something went wrong." };
  } catch {
    return { ok: false, status: 0, code: "NETWORK", message: "Can't reach the server. Check your connection." };
  }
}

export const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});
