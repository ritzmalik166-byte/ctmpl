"use client";

/**
 * Browser helpers for the website's forms: the requests (never throw: a
 * failure comes back as { ok: false, message, errors }) and the one-time-code
 * step used by the contact and careers forms.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { VISIT_HEADER } from "@/lib/visits/shared";
import { visitTag } from "@/lib/visits/tracker";
import type { VerifyPurpose } from "./rules";

export type FormResult<T = object> = ({ ok: true; message: string } & T) | { ok: false; status: number; code?: string; message: string; errors: Record<string, string>; retryAfter?: number };

async function send<T>(url: string, init: RequestInit): Promise<FormResult<T>> {
  try {
    const res = await fetch(url, { cache: "no-store", ...init, headers: { ...init.headers, [VISIT_HEADER]: visitTag() } });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.success !== false) return { ok: true, message: body.message ?? "", ...(body as T) };
    return {
      ok: false,
      status: res.status,
      code: body.code,
      message: body.message || (res.status === 413 ? "That file is too large." : "Something went wrong. Please try again."),
      errors: body.errors ?? {},
      retryAfter: body.retryAfter,
    };
  } catch {
    return { ok: false, status: 0, code: "NETWORK", message: "Can't reach us right now. Check your connection and try again.", errors: {} };
  }
}

export const postJson = <T = object>(url: string, data: unknown) => send<T>(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
export const postForm = <T = object>(url: string, data: FormData) => send<T>(url, { method: "POST", body: data });

/** The page the form was sent from (path only). */
export const currentPage = () => (typeof window === "undefined" ? "" : window.location.pathname.slice(0, 200));

export type VerifyDetails = { country: string; phone: string; email: string; name: string };

/**
 * The code step: request a code for the sender's details, then check what they
 * type. `token` is what the form sends with the enquiry.
 */
export function useVerification(purpose: VerifyPurpose) {
  const [step, setStep] = useState<"form" | "code">("form");
  const [details, setDetails] = useState<VerifyDetails | null>(null);
  const [channel, setChannel] = useState<"sms" | "email">("sms");
  const [sentTo, setSentTo] = useState("");
  const [requesting, setRequesting] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const [devCode, setDevCode] = useState("");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearInterval(timer.current), []);
  const countdown = useCallback((seconds: number) => {
    window.clearInterval(timer.current);
    setResendIn(seconds);
    timer.current = window.setInterval(() => setResendIn((s) => (s <= 1 ? (window.clearInterval(timer.current), 0) : s - 1)), 1000);
  }, []);

  /** Sends a code; on field errors returns them (and stays on the form). */
  const request = useCallback(
    async (next: VerifyDetails): Promise<FormResult> => {
      setRequesting(true);
      setError("");
      const result = await postJson<{ channel: "sms" | "email"; sentTo: string; resendIn: number; devCode?: string }>("/api/verify/send", { purpose, ...next });
      setRequesting(false);
      if (result.ok) {
        setDetails(next);
        setChannel(result.channel);
        setSentTo(result.sentTo);
        setDevCode(result.devCode ?? "");
        setStep("code");
        countdown(result.resendIn);
      } else if (result.retryAfter && result.code === "OTP_COOLDOWN" && details && JSON.stringify(details) === JSON.stringify(next)) {
        // a code was just sent for these same details: go back to typing it
        setStep("code");
        countdown(result.retryAfter);
      }
      return result;
    },
    [purpose, countdown, details]
  );

  const resend = useCallback(async () => {
    if (!details || resendIn > 0 || requesting) return;
    const result = await request(details);
    if (!result.ok) {
      setError(result.message);
      if (result.retryAfter && result.retryAfter < 600) countdown(result.retryAfter);
    }
  }, [details, resendIn, requesting, request, countdown]);

  /** Checks the code: the token on success, null (with `error` set) when wrong. */
  const verify = useCallback(
    async (code: string): Promise<string | null> => {
      if (!details) return null;
      setChecking(true);
      setError("");
      const result = await postJson<{ token: string }>("/api/verify/check", { purpose, ...details, code });
      setChecking(false);
      if (result.ok) return result.token;
      setError(result.errors.code ?? result.message);
      return null;
    },
    [purpose, details]
  );

  /** Back to the form (to change the number / email). */
  const edit = useCallback(() => {
    setStep("form");
    setError("");
  }, []);

  const reset = useCallback(() => {
    setStep("form");
    setDetails(null);
    setError("");
    setDevCode("");
    window.clearInterval(timer.current);
    setResendIn(0);
  }, []);

  return { step, channel, sentTo, requesting, checking, error, resendIn, devCode, request, resend, verify, edit, reset, setError };
}
