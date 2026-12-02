/** Tiny client for the /api/auth routes. Never throws: network failures come back as a result too. */

export type ApiBody = {
  success?: boolean;
  message?: string;
  code?: string;
  attemptsLeft?: number;
  signupId?: string;
  nextStep?: string;
  channel?: "email" | "sms";
  user?: { name: string; email: string; number: string; isActive: boolean };
};

export type ApiResult = { ok: boolean; status: number; body: ApiBody };

export async function postAuth(path: string, payload: Record<string, unknown>): Promise<ApiResult> {
  try {
    const res = await fetch(`/api/auth/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "same-origin",
    });
    const body = ((await res.json().catch(() => ({}))) ?? {}) as ApiBody;
    return { ok: res.ok && body.success !== false, status: res.status, body };
  } catch {
    return {
      ok: false,
      status: 0,
      body: { message: "Can't reach the server. Check your connection and try again.", code: "NETWORK" },
    };
  }
}

/** Message for a failed call, with the attempts left when the server says so. */
export function errorMessage(result: ApiResult): string {
  const base = result.body.message || "Something went wrong. Please try again.";
  return typeof result.body.attemptsLeft === "number" ? `${base} (${result.body.attemptsLeft} tries left)` : base;
}

/** Only allow same-site paths for ?next= (never "//evil.com" or "https://…"). */
export function safeNext(next: string | null, fallback: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}

export const isEmailLike = (value: string) => value.includes("@");
export const digitsOnly = (value: string) => value.replace(/\D/g, "");
