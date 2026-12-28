"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import gsap from "gsap";
import { CountryPhone } from "@/components/website/forms/CountryPhone";
import { OtpPanel } from "@/components/website/forms/OtpPanel";
import { PaperLoader } from "@/components/ui/PaperLoader";
import { Tape } from "@/features/about/components/Paper";
import { currentPage, postForm, useVerification, type FormResult } from "@/lib/enquiry/client";
import { APPLICANT_NAME_ERROR, DEFAULT_COUNTRY, LIMITS, RESUME_MAX_LABEL, checkApplicantName, checkResumeMeta, cleanApplication, lettersOnly, validateApplication } from "@/lib/enquiry/rules";
import { cn } from "@/lib/utils/cn";
import { applySlip } from "../constants/careers.constants";

/** Typed values are navy (INK); the select and the upload hint stay placeholder grey (HINT). */
const INK = "text-marker-navy";
const HINT = "text-[#9aa6b5]";

const FIELD = cn(
  "block h-12 w-full rounded-[6px] border border-[#e2d6c3] bg-white px-3.5 font-inter text-[15px] leading-6 font-normal outline-none",
  // placeholders: regular weight at 16px (typed text stays bold at 20px)
  "placeholder:text-[#9aa6b5] focus-visible:border-terracotta-deep aria-invalid:border-brand-red disabled:opacity-70",
);

const BUTTON =
  "mt-[30px] flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-linear-to-b from-[#d16a42] to-[#b95534] font-inter text-sm leading-[17px] font-bold text-white drop-shadow-[0_6px_7px_rgba(61,41,20,0.18)] transition-[scale,opacity] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70 aria-busy:cursor-wait";

type FieldName = "name" | "phone" | "email" | "position" | "cv" | "note";
const ORDER: FieldName[] = ["name", "phone", "email", "position", "cv", "note"];

function Field({ label, htmlFor, error, errorId, className, children }: { label: string; htmlFor: string; error?: string; errorId: string; className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block font-inter text-[11px] leading-[12.4px] font-medium tracking-[1.2px] text-terracotta-deep uppercase">
        {label}
      </label>
      <div className="mt-[5.6px]">{children}</div>
      {error && (
        <p id={errorId} className="mt-1 font-inter text-[12px] leading-[14px] font-semibold text-brand-red">
          {error}
        </p>
      )}
    </div>
  );
}

const kb = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/**
 * The application slip (Figma 316:1872's form): checked as it's sent, then the
 * code step (SMS for Indian numbers, email for UAE / UK / Singapore / USA),
 * then the application with the CV (a PDF up to 5 MB) goes to
 * POST /api/careers/apply. Every step disables the slip and shows loading.
 */
export default function ApplyForm() {
  const { title, fields, submit } = applySlip;
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const v = useVerification("career");
  const [values, setValues] = useState({ name: "", country: DEFAULT_COUNTRY as string, phone: "", email: "", position: "", note: "" });
  const [cv, setCv] = useState<File | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const busy = v.requesting || submitting;

  const id = (f: FieldName) => `${uid}-${f}`;
  const a11y = (f: FieldName) => ({ id: id(f), "aria-invalid": errors[f] ? true : undefined, "aria-describedby": errors[f] ? `${id(f)}-err` : undefined });
  const set = (field: keyof typeof values) => (value: string) => {
    setValues((all) => ({ ...all, [field]: value }));
    if (errors[field as FieldName]) setErrors((all) => ({ ...all, [field]: undefined }));
    setFormError("");
  };

  /** Digits and special characters never land in the name; the field says why. */
  const typeName = (value: string) => {
    const letters = lettersOnly(value);
    set("name")(letters);
    if (letters !== value) setErrors((all) => ({ ...all, name: APPLICANT_NAME_ERROR }));
  };

  /** Leaving a filled-in name checks it in full (length, real name). */
  const leaveName = () => {
    const { name } = cleanApplication(values);
    if (name) setErrors((all) => ({ ...all, name: checkApplicantName(name) ?? undefined }));
  };

  const showErrors = (found: Record<string, string>) => {
    setErrors(found as Partial<Record<FieldName, string>>);
    const first = ORDER.find((f) => found[f]);
    if (!first) return;
    if (formRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(formRef.current, { x: 0 }, { keyframes: { x: [-7, 6, -4, 2, 0] }, duration: 0.4, ease: "power1.out" });
    document.getElementById(first === "cv" ? `${id("cv")}-pick` : id(first))?.focus();
  };

  const pickFile = (file: File | null) => {
    setCv(file);
    setFormError("");
    const problem = file ? checkResumeMeta(file) : null;
    setErrors((all) => ({ ...all, cv: problem ?? undefined }));
  };

  const check = () => {
    const found: Record<string, string> = validateApplication(cleanApplication(values));
    const cvError = checkResumeMeta(cv);
    if (cvError) found.cv = cvError;
    return found;
  };

  /** Step 1: check the slip, then ask for a code. */
  const requestCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setFormError("");
    const found = check();
    if (Object.keys(found).length) return showErrors(found);
    const result = await v.request({ country: values.country, phone: values.phone, email: values.email, name: values.name });
    if (!result.ok) {
      if (Object.keys(result.errors).length) showErrors(result.errors);
      else setFormError(result.message);
    }
  };

  /** Step 2: verified, send the application with the CV. */
  const send = async (token: string) => {
    setSubmitting(true);
    const data = new FormData();
    for (const [k, value] of Object.entries(values)) data.set(k, value);
    data.set("cv", cv!);
    data.set("page", currentPage());
    data.set("verification", token);
    const result: FormResult = await postForm("/api/careers/apply", data);
    setSubmitting(false);
    if (result.ok) {
      setDone(true);
      return;
    }
    if (Object.keys(result.errors).length) {
      v.edit();
      showErrors(result.errors);
    } else if (result.code === "NOT_VERIFIED") {
      v.reset();
      setFormError(result.message);
    } else v.setError(result.message);
  };

  const another = () => {
    setValues({ name: "", country: values.country, phone: "", email: "", position: "", note: "" });
    setCv(null);
    setErrors({});
    v.reset();
    setDone(false);
  };

  return (
    <div
      className="relative w-full max-w-[618px] self-center wide-zoom rounded-[6px] bg-notepaper px-6 pt-9 pb-10 shadow-[0_10px_24px_rgb(61_41_20/0.13)] sm:px-10 lg:mt-0.5 lg:min-h-[642px] lg:w-[618px] lg:self-start"
      style={{ rotate: "-0.8deg" }}
    >
      <Tape width={90} rotate={3} className="-top-2.5 left-[270px] origin-top-left max-sm:left-[calc(50%-45px)]" />
      <p className="font-inter text-[13px] leading-[14.6px] font-semibold tracking-[1.6px] text-terracotta-deep uppercase">{title}</p>

      {done ? (
        <div role="status" className="flex min-h-[420px] flex-col items-start justify-center">
          <span className="-rotate-6 rounded-[4px] border-[3px] border-brand-red px-3 py-1 font-typewriter text-lg font-bold tracking-[3px] text-brand-red uppercase">Received</span>
          <p className="mt-6 font-instrument text-[30px] leading-[1.1] font-bold text-[#2b2825]">Thank you, {values.name.split(" ")[0]}!</p>
          <p className="mt-3 max-w-[440px] font-serif-roman text-[20px] leading-[1.3] text-[#3d3026]">Your application and CV are on file. We read every one and call when a desk opens up that suits you.</p>
          <button type="button" onClick={another} className={cn(BUTTON, "max-w-[280px]")}>
            Send another application
          </button>
        </div>
      ) : v.step === "code" ? (
        <div className="mt-6 max-w-[460px]">
          <OtpPanel
            v={v}
            onVerified={send}
            submitting={submitting}
            submitLabel="Verify & send application"
            busyLabel={(stage) => (
              <>
                <PaperLoader />
                {stage === "checking" ? "Checking the code…" : "Sending your application…"}
              </>
            )}
            styles={{
              title: "font-instrument text-[28px] leading-[1.1] font-bold text-[#2b2825]",
              text: "mt-2 font-serif-roman text-[19px] leading-[1.3] text-[#3d3026]",
              label: "block font-inter text-[11px] leading-[12.4px] font-medium tracking-[1.2px] text-terracotta-deep uppercase",
              input: cn(FIELD, INK, "mt-[5.6px] h-14 text-[22px]"),
              error: "mt-1.5 min-h-[14px] font-inter text-[12px] leading-[14px] font-semibold text-brand-red",
              link: "cursor-pointer font-inter text-[13px] font-semibold text-marker-navy underline underline-offset-2 hover:text-terracotta-deep",
            }}
            renderButton={({ busy: working, children, ...button }) => (
              <button {...button} aria-busy={working} className={cn(BUTTON, "mt-5")}>
                {children}
              </button>
            )}
          />
        </div>
      ) : (
        <form ref={formRef} onSubmit={requestCode} noValidate aria-label={title}>
          <fieldset disabled={busy} className="mt-[23px] grid gap-x-5 gap-y-5 sm:grid-cols-[250px_268px]">
            <Field label={fields.name.label} htmlFor={id("name")} error={errors.name} errorId={`${id("name")}-err`}>
              <input {...a11y("name")} name="name" autoComplete="name" maxLength={LIMITS.name.max} value={values.name} onChange={(e) => typeName(e.target.value)} onBlur={leaveName} placeholder={fields.name.placeholder} className={cn(FIELD, INK)} />
            </Field>
            <Field label={fields.phone.label} htmlFor={id("phone")} error={errors.phone} errorId={`${id("phone")}-err`}>
              <CountryPhone
                id={id("phone")}
                country={values.country}
                onCountry={set("country")}
                phone={values.phone}
                onPhone={set("phone")}
                invalid={!!errors.phone}
                describedBy={errors.phone ? `${id("phone")}-err` : undefined}
                disabled={busy}
                selectClassName={cn("h-12 rounded-[6px] border border-[#e2d6c3] bg-white px-2.5 font-inter text-[15px] leading-6 font-normal focus-within:border-terracotta-deep", INK)}
                inputClassName={cn(FIELD, INK, "px-3")}
              />
            </Field>
            <Field label={fields.email.label} htmlFor={id("email")} error={errors.email} errorId={`${id("email")}-err`} className="sm:col-span-2">
              <input {...a11y("email")} name="email" type="email" autoComplete="email" maxLength={254} value={values.email} onChange={(e) => set("email")(e.target.value)} placeholder={fields.email.placeholder} className={cn(FIELD, INK)} />
            </Field>
            <Field label={fields.position.label} htmlFor={id("position")} error={errors.position} errorId={`${id("position")}-err`} className="sm:col-span-2">
              <div className="relative">
                <select {...a11y("position")} name="position" value={values.position} onChange={(e) => set("position")(e.target.value)} className={cn(FIELD, values.position ? INK : HINT, "cursor-pointer appearance-none pr-10")}>
                  <option value="" disabled>
                    Choose a position
                  </option>
                  {fields.position.options.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
                <span aria-hidden="true" className="pointer-events-none absolute top-3 right-4 text-xl leading-6 text-[#9aa6b5]">
                  ▾
                </span>
              </div>
            </Field>
            <Field label={fields.cv.label} htmlFor={id("cv")} error={errors.cv} errorId={`${id("cv")}-err`} className="sm:col-span-2">
              <div className="relative">
                <button
                  type="button"
                  id={`${id("cv")}-pick`}
                  onClick={() => fileRef.current?.click()}
                  aria-describedby={errors.cv ? `${id("cv")}-err` : undefined}
                  className={cn(FIELD, cv ? INK : HINT, "flex cursor-pointer items-center gap-2 overflow-hidden pr-12 text-left whitespace-nowrap", errors.cv && "border-brand-red")}
                >
                  {cv ? (
                    <>
                      <span className="shrink-0 rounded-[3px] bg-brand-red px-1.5 py-0.5 font-typewriter text-[10px] leading-none text-white">PDF</span>
                      <span className="truncate">{cv.name}</span>
                      <span className="shrink-0 font-inter text-[13px] font-semibold text-[#9aa6b5]">{kb(cv.size)}</span>
                    </>
                  ) : (
                    <span className="truncate">{fields.cv.placeholder}</span>
                  )}
                </button>
                {cv && (
                  <button
                    type="button"
                    onClick={() => {
                      pickFile(null);
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    aria-label="Remove the CV"
                    className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full font-inter text-lg text-[#9aa6b5] transition hover:bg-[#f3ece0] hover:text-brand-red"
                  >
                    ×
                  </button>
                )}
                <input
                  ref={fileRef}
                  id={id("cv")}
                  name="cv"
                  type="file"
                  accept="application/pdf,.pdf"
                  tabIndex={-1}
                  className="sr-only"
                  onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                />
              </div>
            </Field>
            <Field label={fields.note.label} htmlFor={id("note")} error={errors.note} errorId={`${id("note")}-err`} className="sm:col-span-2">
              <textarea {...a11y("note")} name="note" rows={3} maxLength={1500} value={values.note} onChange={(e) => set("note")(e.target.value)} placeholder={fields.note.placeholder} className={cn(FIELD, INK, "h-24 resize-none py-3")} />
            </Field>
          </fieldset>

          <button type="submit" disabled={busy} aria-busy={v.requesting} className={BUTTON}>
            {v.requesting ? (
              <>
                <PaperLoader />
                Sending your code…
              </>
            ) : (
              submit
            )}
          </button>
          <p role="alert" className={cn("mt-2 min-h-[14px] text-center font-inter text-[12px] leading-[14px] font-semibold text-brand-red", !formError && "invisible")}>
            {formError || " "}
          </p>
          <p className="text-center font-inter text-[12px] leading-4 text-[#8f8478]">PDF only, up to {RESUME_MAX_LABEL}. We verify your {values.country === "IN" ? "mobile by SMS" : "email"} before it&apos;s sent.</p>
        </form>
      )}
    </div>
  );
}
