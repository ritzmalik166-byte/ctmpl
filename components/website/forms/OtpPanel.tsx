"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { OTP_LENGTH } from "@/lib/enquiry/rules";
import type { useVerification } from "@/lib/enquiry/client";
import { cn } from "@/lib/utils/cn";

type Verification = ReturnType<typeof useVerification>;

/**
 * The one-time-code step of the contact and careers forms: where the code
 * went, one box for the 6 digits (pastes and SMS autofill work), the verify
 * button, resend (after a countdown) and a way back to change the details.
 * `onVerified` gets the token; `submitting` keeps everything disabled while
 * the form itself is then sent. Styled by the form (`styles`).
 */
export function OtpPanel({
  v,
  onVerified,
  submitting = false,
  submitLabel,
  busyLabel,
  styles,
  renderButton,
}: {
  v: Verification;
  onVerified: (token: string) => void | Promise<void>;
  submitting?: boolean;
  submitLabel: string;
  busyLabel: (stage: "checking" | "submitting") => ReactNode;
  styles: { title: string; text: string; label: string; input: string; error: string; link: string };
  /** The form's own button (so it keeps its look); gets type/disabled/children. */
  renderButton: (props: { type: "submit"; disabled: boolean; busy: boolean; children: ReactNode }) => ReactNode;
}) {
  // in development without an SMS / mail gateway, the server hands back the code: it's filled in
  const [code, setCode] = useState(v.devCode);
  const input = useRef<HTMLInputElement>(null);
  const busy = v.checking || submitting;

  useEffect(() => {
    input.current?.focus();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    if (code.length !== OTP_LENGTH) {
      v.setError(`Enter the ${OTP_LENGTH}-digit code.`);
      input.current?.focus();
      return;
    }
    const token = await v.verify(code);
    if (token) await onVerified(token);
    else {
      setCode("");
      input.current?.focus();
    }
  };

  const where = v.channel === "sms" ? "mobile" : "email";
  return (
    <form onSubmit={submit} noValidate aria-label={`Verify your ${where}`}>
      <p className={styles.title}>{v.channel === "sms" ? "Check your phone" : "Check your inbox"}</p>
      <p className={styles.text}>
        We sent a {OTP_LENGTH}-digit code to <strong className="font-bold whitespace-nowrap">{v.sentTo}</strong>
        {v.channel === "email" ? " (look in spam too)." : "."}
      </p>

      <label className="mt-4 block">
        <span className={styles.label}>Verification code</span>
        <input
          ref={input}
          name="code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH));
            if (v.error) v.setError("");
          }}
          disabled={busy}
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="\d*"
          maxLength={OTP_LENGTH}
          placeholder={"•".repeat(OTP_LENGTH)}
          aria-invalid={v.error ? true : undefined}
          aria-describedby={v.error ? "otp-error" : undefined}
          className={cn("tracking-[0.5em] tabular-nums", styles.input)}
        />
      </label>
      <p id="otp-error" role="alert" aria-live="polite" className={cn(styles.error, !v.error && "invisible")}>
        {v.error || " "}
      </p>

      {renderButton({ type: "submit", disabled: busy || code.length !== OTP_LENGTH, busy, children: busy ? busyLabel(submitting ? "submitting" : "checking") : submitLabel })}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <button type="button" onClick={v.resend} disabled={busy || v.resendIn > 0 || v.requesting} className={cn(styles.link, "disabled:cursor-default disabled:no-underline disabled:opacity-55")}>
          {v.requesting ? "Sending a new code…" : v.resendIn > 0 ? `Resend code in ${v.resendIn}s` : "Resend code"}
        </button>
        <button type="button" onClick={v.edit} disabled={busy} className={cn(styles.link, "disabled:opacity-55")}>
          Change {v.channel === "sms" ? "number" : "email"}
        </button>
      </div>
    </form>
  );
}
