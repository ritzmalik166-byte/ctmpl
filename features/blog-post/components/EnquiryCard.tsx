"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { floors } from "@/features/service-floor/constants/floors";
import { CrumpleButton } from "@/components/ui/CrumpleButton";
import { PaperLoader } from "@/components/ui/PaperLoader";
import { BUTTON_SIZE } from "@/components/ui/buttonSize";
import { Pin } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";

type Field = "name" | "phone" | "email" | "service" | "message";
type Errors = Partial<Record<Field, string>>;

const PHONE_RE = /^\+?[0-9][0-9\s-]{8,14}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(data: Record<Field, string>): Errors {
  const errors: Errors = {};
  if (data.name.trim().length < 2) errors.name = "Please write your name.";
  if (!PHONE_RE.test(data.phone.trim())) errors.phone = "A 10-digit phone number, please.";
  if (data.email.trim() && !EMAIL_RE.test(data.email.trim())) errors.email = "That email doesn't look right.";
  if (!data.service) errors.service = "Pick what you need help with.";
  return errors;
}

const fieldCls =
  "peer w-full rounded-none border-0 border-b-2 border-dashed border-[#cdbfa8] bg-transparent px-0 pt-1 pb-1.5 font-inter text-[15px] text-ink-warm outline-none transition-colors placeholder:text-[#ab9f8e] focus:border-solid focus:border-brand-red aria-invalid:border-brand-red disabled:text-stone";
const labelCls = "font-typewriter text-[10.5px] leading-4 font-bold tracking-[1.4px] text-stone uppercase";

/**
 * The sticky enquiry form: a clipboard pinned beside the story. Name, phone,
 * email (optional), the floor they need and a short message; it checks the
 * fields, shakes when something is missing and stamps "Received" once sent.
 *
 * Sending is a stand-in for now (no enquiry endpoint exists yet): wire `send`
 * to the enquiry API when it is built. The post's title goes along as the source.
 */
export function EnquiryCard({ source, className, compact = false }: { source: string; className?: string; compact?: boolean }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});

  const send = async (data: Record<Field, string>) => {
    void data; // TODO: POST { ...data, source } to the enquiry API once it exists
    await new Promise((done) => setTimeout(done, 1400));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "idle") return;
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries((["name", "phone", "email", "service", "message"] as Field[]).map((k) => [k, String(form.get(k) ?? "")])) as Record<Field, string>;
    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) {
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(formRef.current, { x: 0 }, { keyframes: { x: [-8, 7, -5, 3, 0] }, duration: 0.45, ease: "power1.out" });
      formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    setStatus("sending");
    await send(data);
    setStatus("sent");
  };

  const id = (f: Field) => `${uid}-${f}`;
  const err = (f: Field) =>
    errors[f] ? (
      <span id={`${id(f)}-err`} className="mt-1 block font-inter text-[12px] font-medium text-brand-red">
        {errors[f]}
      </span>
    ) : null;
  const a11y = (f: Field) => ({ id: id(f), name: f, "aria-invalid": errors[f] ? true : undefined, "aria-describedby": errors[f] ? `${id(f)}-err` : undefined });

  return (
    <div data-enquiry className={cn("relative", className)}>
      {/* the clipboard: a kraft board with a steel clip, the form on cream paper */}
      <div className="relative rounded-[14px] bg-[#c99c6b] p-2.5 pt-7 shadow-[0_14px_30px_rgb(61_41_20/0.22)]">
        <span aria-hidden="true" className="absolute -top-3 left-1/2 h-8 w-28 -translate-x-1/2 rounded-[8px] bg-[linear-gradient(#8e8a83,#6c6862)] shadow-[0_3px_6px_rgb(0_0_0/0.25)]">
          <span className="absolute top-2 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full bg-[#4c4944]" />
        </span>
        <div className="relative rounded-[6px] bg-index-card px-5 pt-6 pb-6 sm:px-6">
          {status === "sent" ? (
            <div role="status" className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <span className="-rotate-6 rounded-[4px] border-[3px] border-brand-red px-3 py-1 font-typewriter text-lg font-bold tracking-[3px] text-brand-red uppercase">Received</span>
              <p className="mt-5 text-[22px] leading-7 font-bold text-ink-warm">Thank you. Your note is on our desk.</p>
              <p className="mt-2 font-inter text-[14.5px] leading-6 text-stone">We reply within one working day. For anything urgent, call us.</p>
            </div>
          ) : (
            <>
              <p className={labelCls}>Have a brief?</p>
              <h2 id={`${uid}-title`} className="mt-1.5 text-[24px] leading-[29px] font-bold tracking-[-0.4px] text-ink-warm">
                Let&rsquo;s talk about <span className="text-brand-red">your project</span>.
              </h2>
              {!compact && <p className="mt-2 font-inter text-[14px] leading-[21px] text-stone">Leave your details and the right floor will call you back.</p>}

              <form ref={formRef} onSubmit={submit} noValidate aria-labelledby={`${uid}-title`} className="mt-5">
                <fieldset disabled={status !== "idle"} className="grid gap-4">
                  <label htmlFor={id("name")} className="block">
                    <span className={labelCls}>Your name *</span>
                    <input {...a11y("name")} type="text" autoComplete="name" placeholder="Full name" className={fieldCls} />
                    {err("name")}
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                    <label htmlFor={id("phone")} className="block">
                      <span className={labelCls}>Phone *</span>
                      <input {...a11y("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" className={fieldCls} />
                      {err("phone")}
                    </label>
                    <label htmlFor={id("email")} className="block">
                      <span className={labelCls}>Email</span>
                      <input {...a11y("email")} type="email" autoComplete="email" placeholder="you@company.com" className={fieldCls} />
                      {err("email")}
                    </label>
                  </div>
                  <label htmlFor={id("service")} className="block">
                    <span className={labelCls}>I need help with *</span>
                    <select {...a11y("service")} defaultValue="" className={cn(fieldCls, "cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%2367625e%22 stroke-width=%222%22/></svg>')] bg-[length:12px_8px] bg-[right_2px_center] bg-no-repeat pr-6")}>
                      <option value="" disabled>
                        Choose a floor
                      </option>
                      {floors.map((f) => (
                        <option key={f.slug} value={f.slug}>
                          {f.name}
                        </option>
                      ))}
                      <option value="other">Something else</option>
                    </select>
                    {err("service")}
                  </label>
                  <label htmlFor={id("message")} className="block">
                    <span className={labelCls}>A line about it</span>
                    <textarea {...a11y("message")} rows={compact ? 2 : 3} placeholder="Budget, timeline, anything useful" className={cn(fieldCls, "resize-none")} />
                  </label>
                  <input type="hidden" name="source" value={source} />
                  <CrumpleButton
                    type="submit"
                    aria-busy={status === "sending"}
                    chunkColors={["#d16a42", "var(--color-paper-cream)", "#b95534"]}
                    className={cn(
                      BUTTON_SIZE,
                      "mt-1 w-full cursor-pointer rounded-full bg-[linear-gradient(100deg,#d16a42_50%,#b95534_50.3%)] whitespace-nowrap text-[#faf6ef] shadow-[0_4px_10px_rgb(131_80_49/0.25)] transition-[scale] active:scale-[0.99] disabled:cursor-wait data-flipped:bg-paper-cream data-flipped:bg-none data-flipped:text-ink-soft data-flipped:shadow-[inset_0_0_0_1.5px_#d16a42]",
                    )}
                  >
                    {status === "sending" ? (
                      <>
                        <PaperLoader />
                        Sending…
                      </>
                    ) : (
                      "Send my enquiry"
                    )}
                  </CrumpleButton>
                  <p className="text-center font-inter text-[12px] leading-4 text-[#8f8478]">We never share your details. No spam, ever.</p>
                </fieldset>
              </form>
            </>
          )}
        </div>
      </div>
      <Pin color="red" className="top-[34px] right-5" />
    </div>
  );
}
