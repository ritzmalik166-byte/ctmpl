"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { DASHBOARD_PATH, RESEND_SECONDS, loginCopy, loginReasons } from "../constants/auth.constants";
import { errorMessage, isEmailLike, postAuth, safeNext } from "../lib/authApi";
import { useCountdown } from "../hooks/useCountdown";
import { AuthScene } from "./AuthScene";
import { AuthPad, PadHeading, RubberStamp } from "./AuthPad";
import { OtpInput, PadButton, PadField, PadLinkButton, StickyNote, padLabel } from "./PadControls";
import { StaffPass, type PassStamp } from "./StaffPass";

type Step = "credentials" | "otp" | "granted";
type Note = { tone: "info" | "error" | "success"; text: string; key: number } | null;

/**
 * Staff login: email or mobile + password → a one-time code (by email or SMS,
 * whichever was typed) → the JWT cookie, then on to the dashboard.
 * Inactive accounts are sent to /pending-approval.
 */
export function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"), DASHBOARD_PATH);
  const reason = params.get("reason");

  const [step, setStep] = useState<Step>("credentials");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [userName, setUserName] = useState("");
  const [note, setNote] = useState<Note>(reason && loginReasons[reason] ? { tone: "info", text: loginReasons[reason], key: 0 } : null);
  const [fieldErrors, setFieldErrors] = useState<{ identifier?: string; password?: string }>({});
  const { left, start } = useCountdown();

  const say = (tone: "info" | "error" | "success", text: string) => setNote((prev) => ({ tone, text, key: (prev?.key ?? 0) + 1 }));

  const requestOtp = async () => {
    setBusy(true);
    const result = await postAuth("login", { identifier, password });
    setBusy(false);

    if (result.ok) {
      setSentTo(result.body.message?.replace(/^OTP sent to /, "") ?? "");
      setOtp("");
      setStep("otp");
      start(RESEND_SECONDS);
      say("success", result.body.message ?? "Code sent.");
      return;
    }
    if (result.body.code === "ACCOUNT_PENDING_APPROVAL") {
      router.push("/pending-approval");
      return;
    }
    if (result.body.code === "OTP_COOLDOWN") start(RESEND_SECONDS);
    say("error", errorMessage(result));
  };

  const submitCredentials = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const errors: typeof fieldErrors = {};
    if (!identifier.trim()) errors.identifier = "Who's coming in? Add your email or mobile.";
    if (!password) errors.password = "The password, please.";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    await requestOtp();
  };

  const verify = async (code: string) => {
    if (busy || code.length !== 6) return;
    setBusy(true);
    const result = await postAuth("login/verify-otp", { identifier, otp: code });

    if (result.ok) {
      setUserName(result.body.user?.name ?? "");
      setStep("granted");
      setNote(null);
      window.setTimeout(() => router.replace(next), 1400);
      return;
    }
    setBusy(false);
    if (result.body.code === "ACCOUNT_PENDING_APPROVAL") {
      router.push("/pending-approval");
      return;
    }
    setOtp("");
    say("error", errorMessage(result));
    if (["OTP_EXPIRED", "OTP_LOCKED"].includes(result.body.code ?? "")) start(0);
  };

  const viaEmail = isEmailLike(identifier);
  const stamps: PassStamp[] =
    step === "otp" ? [{ label: "Code sent", tone: "blue" }] : step === "granted" ? [{ label: "Access granted", tone: "green" }] : [];

  const pass = (
    <StaffPass
      title="Staff pass"
      color="#285f8e"
      name={userName}
      namePlaceholder="Team member"
      idLine={identifier ? `ID · ${identifier}` : undefined}
      stamps={stamps}
      bumpKey={`${identifier.length}-${step}`}
    />
  );

  const pad = (
    <AuthPad>
      {step === "credentials" && (
        <div key="credentials" className="auth-sheet-in">
          <PadHeading eyebrow={loginCopy.eyebrow} title={loginCopy.title} intro={loginCopy.intro} />
          {note && (
            <StickyNote key={note.key} tone={note.tone}>
              {note.text}
            </StickyNote>
          )}
          <form onSubmit={submitCredentials} noValidate className="mt-3">
            <fieldset disabled={busy} className="flex flex-col">
              <PadField
                label={loginCopy.identifierLabel}
                name="identifier"
                autoComplete="username"
                inputMode={viaEmail ? "email" : "text"}
                placeholder={loginCopy.identifierPlaceholder}
                value={identifier}
                error={fieldErrors.identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                autoFocus
              />
              <PadField
                label={loginCopy.passwordLabel}
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder={loginCopy.passwordPlaceholder}
                value={password}
                error={fieldErrors.password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <p className="mt-3 font-caveat text-[18px] leading-tight text-[#67625e]">
                {identifier.trim()
                  ? viaEmail
                    ? "✉  We'll email your code."
                    : "📱  We'll text your code."
                  : "Your code goes to whichever one you type."}
              </p>
              <div className="pt-5">
                <PadButton type="submit" busy={busy} busyLabel={loginCopy.sending}>
                  {left > 0 ? `${loginCopy.resendIn} ${left}s` : loginCopy.submit}
                </PadButton>
              </div>
            </fieldset>
          </form>
          <p className="mt-6 text-center font-inter text-[14px] text-[#67625e]">
            {loginCopy.noAccount}{" "}
            <Link href="/signup" title={loginCopy.signupLink} className="font-bold text-[#d16a42] underline decoration-[1.5px] underline-offset-4 hover:text-[#b95534]">
              {loginCopy.signupLink}
            </Link>
          </p>
        </div>
      )}

      {step === "otp" && (
        <div key="otp" className="auth-sheet-in">
          <PadHeading
            eyebrow={viaEmail ? "Check your inbox" : "Check your phone"}
            title={
              <>
                {loginCopy.otpTitle} {viaEmail ? "email" : "messages"}.
              </>
            }
            intro={
              <>
                We sent a 6-digit code to <span className="font-typewriter text-[15px] font-bold">{sentTo || identifier}</span>. It
                expires in 10 minutes.
              </>
            }
          />
          {note && (
            <StickyNote key={note.key} tone={note.tone}>
              {note.text}
            </StickyNote>
          )}
          <form
            noValidate
            className="mt-6"
            onSubmit={(e) => {
              e.preventDefault();
              void verify(otp);
            }}
          >
            <span className={padLabel}>{loginCopy.otpLabel}</span>
            <OtpInput value={otp} onChange={setOtp} onComplete={verify} disabled={busy} invalid={note?.tone === "error"} />
            <div className="pt-7">
              <PadButton type="submit" busy={busy} busyLabel={loginCopy.verifying} disabled={otp.length !== 6}>
                {loginCopy.verify}
              </PadButton>
            </div>
          </form>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <PadLinkButton disabled={left > 0 || busy} onClick={() => void requestOtp()}>
              {left > 0 ? `${loginCopy.resendIn} ${left}s` : loginCopy.resend}
            </PadLinkButton>
            <PadLinkButton
              onClick={() => {
                setStep("credentials");
                setNote(null);
                setOtp("");
              }}
            >
              {loginCopy.changeIdentifier}
            </PadLinkButton>
          </div>
        </div>
      )}

      {step === "granted" && (
        <div key="granted" role="status" className="auth-sheet-in relative min-h-[340px]">
          <PadHeading
            eyebrow="Front desk"
            title={loginCopy.grantedTitle}
            intro={
              <>
                {userName ? <>Good to see you, {userName.split(" ")[0]}. </> : null}
                {loginCopy.grantedMessage}
              </>
            }
          />
          <p className="mt-6 font-caveat text-[28px] leading-none font-bold text-[#3b3a6b]">— Team CTM</p>
          <RubberStamp tone="green" className="right-2 bottom-6 rotate-[-9deg] px-4 py-1.5 text-[22px] sm:text-[26px]">
            Access granted
          </RubberStamp>
        </div>
      )}
    </AuthPad>
  );

  return <AuthScene pad={pad} pass={pass} />;
}
