"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/utils/cn";
import { checkEmail } from "@/lib/validation/email";
import { RESEND_SECONDS, signupCopy } from "../constants/auth.constants";
import { digitsOnly, errorMessage, postAuth } from "../lib/authApi";
import { useCountdown } from "../hooks/useCountdown";
import { AuthScene } from "./AuthScene";
import { AuthPad, PadHeading, RubberStamp } from "./AuthPad";
import { OtpInput, PadButton, PadField, PadLinkButton, StickyNote, padLabel } from "./PadControls";
import { StaffPass, type PassStamp } from "./StaffPass";

type Step = "details" | "email" | "number" | "done";
type Note = { tone: "info" | "error" | "success"; text: string; key: number } | null;
type Details = { name: string; email: string; number: string; password: string; confirm: string };
type Errors = Partial<Record<keyof Details, string>>;

function normalizeMobile(value: string) {
  let d = digitsOnly(value);
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return d;
}

function validate(d: Details): Errors {
  const e: Errors = {};
  if (d.name.trim().length < 2) e.name = "Your name, please (2+ letters).";
  const emailError = checkEmail(d.email.trim(), true);
  if (emailError) e.email = emailError;
  if (!/^[6-9]\d{9}$/.test(normalizeMobile(d.number))) e.number = "A 10-digit Indian mobile number.";
  if (d.password.length < 8) e.password = "At least 8 characters.";
  if (d.confirm !== d.password) e.confirm = "The two passwords don't match.";
  return e;
}

/** 0–4: length, mixed case, digit, symbol. */
function strength(password: string) {
  if (!password) return 0;
  let score = password.length >= 8 ? 1 : 0;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return score;
}

const STRENGTH_LABEL = ["", "Pencil", "Ballpoint", "Fountain pen", "Signed in ink"];
const STRENGTH_COLOR = ["#e2d6c2", "#e05a47", "#d69a2f", "#5c8fbf", "#2f8a4f"];

/** Index-card tabs over the pad: Details → Email → Mobile. */
function StepTabs({ step }: { step: Step }) {
  const index = { details: 0, email: 1, number: 2, done: 3 }[step];
  return (
    <ol className="mb-6 flex gap-1.5 sm:gap-2" aria-label="Signup progress">
      {signupCopy.steps.map((label, i) => {
        const done = i < index;
        const current = i === index;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={cn(
              "flex flex-1 items-center gap-1.5 rounded-t-md border-b-[3px] px-2 py-1.5 font-typewriter text-[10px] font-bold tracking-[1.2px] uppercase transition-colors sm:px-3 sm:text-[11px]",
              done && "border-[#2f8a4f] bg-[#e3f1df] text-[#1f5a32]",
              current && "border-[#d16a42] bg-[#fbe6da] text-[#8f3d1f]",
              !done && !current && "border-[#e2d6c2] bg-[#f6efe2] text-[#9d948c]"
            )}
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] text-white",
                done ? "bg-[#2f8a4f]" : current ? "bg-[#d16a42]" : "bg-[#c9bfb2]"
              )}
            >
              {done ? "✓" : i + 1}
            </span>
            <span className="truncate">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * New joinee signup, in three sheets: details → email code → mobile code.
 * The account is only created after both are verified, and stays inactive
 * until an admin approves it.
 */
export function SignupView() {
  const [step, setStep] = useState<Step>("details");
  const [details, setDetails] = useState<Details>({ name: "", email: "", number: "", password: "", confirm: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [signupId, setSignupId] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>(null);
  const { left, start } = useCountdown();

  const say = (tone: "info" | "error" | "success", text: string) => setNote((prev) => ({ tone, text, key: (prev?.key ?? 0) + 1 }));
  const set = (field: keyof Details) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setDetails((d) => ({ ...d, [field]: e.target.value }));
    if (errors[field]) setErrors((x) => ({ ...x, [field]: undefined }));
  };

  const restart = (message?: string) => {
    setStep("details");
    setSignupId("");
    setOtp("");
    if (message) say("error", message);
    else setNote(null);
  };

  const submitDetails = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate(details);
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    const result = await postAuth("signup", {
      name: details.name.trim(),
      email: details.email.trim(),
      number: normalizeMobile(details.number),
      password: details.password,
    });
    setBusy(false);

    if (result.ok && result.body.signupId) {
      setSignupId(result.body.signupId);
      setStep("email");
      setOtp("");
      start(RESEND_SECONDS);
      say("success", result.body.message ?? "Code sent.");
    } else {
      if (result.body.code === "OTP_COOLDOWN") start(RESEND_SECONDS);
      say("error", errorMessage(result));
    }
  };

  const verify = async (code: string) => {
    if (busy || code.length !== 6) return;
    setBusy(true);
    const path = step === "email" ? "signup/verify-email" : "signup/verify-number";
    const result = await postAuth(path, { signupId, otp: code });
    setBusy(false);
    setOtp("");

    if (result.body.code === "SIGNUP_EXPIRED") return restart(errorMessage(result));

    if (step === "email") {
      if (result.ok || result.body.nextStep === "VERIFY_NUMBER") {
        setStep("number");
        start(result.ok ? RESEND_SECONDS : 0);
        say(result.ok ? "success" : "error", result.body.message ?? "Email verified.");
        return;
      }
    } else if (result.ok) {
      setStep("done");
      setNote(null);
      return;
    }
    if (result.body.code === "ACCOUNT_EXISTS") return restart(errorMessage(result));
    say("error", errorMessage(result));
  };

  const resend = async () => {
    setBusy(true);
    const result = await postAuth("signup/resend-otp", { signupId });
    setBusy(false);
    if (result.body.code === "SIGNUP_EXPIRED") return restart(errorMessage(result));
    start(RESEND_SECONDS);
    say(result.ok ? "success" : "error", result.ok ? (result.body.message ?? "Code sent.") : errorMessage(result));
  };

  const emailVerified = step === "number" || step === "done";
  const stamps: PassStamp[] = [
    ...(emailVerified ? [{ label: "Email ✓", tone: "green" as const }] : []),
    ...(step === "done" ? [{ label: "Mobile ✓", tone: "green" as const }, { label: "Pending", tone: "red" as const }] : []),
  ];
  const mobile = normalizeMobile(details.number);
  const score = strength(details.password);

  const pass = (
    <StaffPass
      title="New joinee"
      color="#bf5d3a"
      name={details.name}
      idLine={details.email ? details.email : mobile ? `+91 ${mobile}` : undefined}
      stamps={stamps}
      bumpKey={`${details.name.length}-${details.email.length}-${step}`}
    />
  );

  const otpSheet = (channel: "email" | "number") => (
    <div key={channel} className="auth-sheet-in">
      <PadHeading
        eyebrow={channel === "email" ? "Step 2 · Email" : "Step 3 · Mobile"}
        title={channel === "email" ? "Check your inbox." : "Check your messages."}
        intro={
          <>
            {channel === "email" ? signupCopy.emailTitle : signupCopy.numberTitle}{" "}
            <span className="font-typewriter text-[15px] font-bold">
              {channel === "email" ? details.email.trim().toLowerCase() : `+91 ${mobile}`}
            </span>
            .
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
        <span className={padLabel}>One-time code</span>
        <OtpInput key={channel} value={otp} onChange={setOtp} onComplete={verify} disabled={busy} invalid={note?.tone === "error"} />
        <div className="pt-7">
          <PadButton type="submit" busy={busy} busyLabel="Verifying" disabled={otp.length !== 6}>
            {channel === "email" ? signupCopy.verifyEmail : signupCopy.verifyNumber}
          </PadButton>
        </div>
      </form>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <PadLinkButton disabled={left > 0 || busy} onClick={() => void resend()}>
          {left > 0 ? `Resend in ${left}s` : "Resend code"}
        </PadLinkButton>
        <PadLinkButton onClick={() => restart()}>{signupCopy.backToDetails}</PadLinkButton>
      </div>
    </div>
  );

  const pad = (
    <AuthPad>
      {step !== "done" && <StepTabs step={step} />}

      {step === "details" && (
        <div key="details" className="auth-sheet-in">
          <PadHeading eyebrow={signupCopy.eyebrow} title={signupCopy.title} intro={signupCopy.intro} />
          {note && (
            <StickyNote key={note.key} tone={note.tone}>
              {note.text}
            </StickyNote>
          )}
          <form onSubmit={submitDetails} noValidate className="mt-2">
            <fieldset disabled={busy} className="grid gap-x-6 sm:grid-cols-2">
              <PadField
                className="sm:col-span-2"
                {...signupCopy.fields.name}
                name="name"
                value={details.name}
                error={errors.name}
                onChange={set("name")}
                autoFocus
              />
              <PadField
                {...signupCopy.fields.email}
                name="email"
                type="email"
                inputMode="email"
                value={details.email}
                error={errors.email}
                onChange={set("email")}
              />
              <PadField
                {...signupCopy.fields.number}
                name="number"
                type="tel"
                inputMode="numeric"
                prefix="+91"
                value={details.number}
                error={errors.number}
                onChange={set("number")}
              />
              <PadField
                {...signupCopy.fields.password}
                name="password"
                type="password"
                value={details.password}
                error={errors.password}
                onChange={set("password")}
              />
              <PadField
                {...signupCopy.fields.confirm}
                name="confirm"
                type="password"
                value={details.confirm}
                error={errors.confirm}
                onChange={set("confirm")}
              />

              {/* password strength, as the pen you'd sign with */}
              <div className="mt-3 flex items-center gap-3 sm:col-span-2" aria-live="polite">
                <div className="flex flex-1 gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 flex-1 rounded-full transition-colors duration-300"
                      style={{ backgroundColor: score >= i ? STRENGTH_COLOR[score] : "#ece3d3" }}
                    />
                  ))}
                </div>
                <span className="w-[112px] text-right font-caveat text-[18px] leading-none font-bold" style={{ color: STRENGTH_COLOR[score] }}>
                  {STRENGTH_LABEL[score]}
                </span>
              </div>

              <div className="pt-6 sm:col-span-2">
                <PadButton type="submit" busy={busy} busyLabel={signupCopy.sending}>
                  {left > 0 ? `Resend in ${left}s` : signupCopy.submit}
                </PadButton>
              </div>
            </fieldset>
          </form>
          <p className="mt-6 text-center font-inter text-[14px] text-[#67625e]">
            {signupCopy.haveAccount}{" "}
            <Link href="/login" title={signupCopy.loginLink} className="font-bold text-[#d16a42] underline decoration-[1.5px] underline-offset-4 hover:text-[#b95534]">
              {signupCopy.loginLink}
            </Link>
          </p>
        </div>
      )}

      {step === "email" && otpSheet("email")}
      {step === "number" && otpSheet("number")}

      {step === "done" && (
        <div key="done" role="status" className="auth-sheet-in relative min-h-[380px]">
          <PadHeading
            eyebrow="Form received"
            title={
              <>
                {signupCopy.doneTitle}, {details.name.trim().split(" ")[0]}!
              </>
            }
            intro={signupCopy.doneMessage}
          />
          <p className="mt-5 font-caveat text-[28px] leading-none font-bold text-[#3b3a6b]">{signupCopy.doneSignature}</p>
          <RubberStamp className="right-1 bottom-24 rotate-[-9deg] px-4 py-1.5 text-[20px] sm:text-[26px]">Submitted</RubberStamp>
          <div className="mt-24 grid gap-3 sm:grid-cols-2">
            <Link
              href="/" title="Back to website"
              className="flex h-12 cursor-pointer items-center justify-center rounded-full bg-paper-cream font-inter text-[15px] font-bold text-ink-soft shadow-[inset_0_0_0_1.5px_#d16a42] transition hover:-translate-y-0.5"
            >
              Back to website
            </Link>
            <Link
              href="/login" title="Go to sign in"
              className="flex h-12 items-center justify-center rounded-full bg-[linear-gradient(100deg,#d16a42_50%,#b95534_50.3%)] font-inter text-[15px] font-bold text-white shadow-[0_6px_10px_rgba(64,41,20,0.25)] transition hover:-translate-y-0.5"
            >
              Go to sign in
            </Link>
          </div>
        </div>
      )}
    </AuthPad>
  );

  return <AuthScene pad={pad} pass={pass} />;
}
