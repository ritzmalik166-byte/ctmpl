"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { SERVICE_OPTIONS, cleanContact, validateContact } from "@/lib/enquiry/rules";
import { currentPage, postJson } from "@/lib/enquiry/client";
import { CrumpleButton } from "@/components/ui/CrumpleButton";
import { PaperLoader } from "@/components/ui/PaperLoader";
import { BUTTON_SIZE } from "@/components/ui/buttonSize";
import { Pin } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";

type Field = "name" | "phone" | "email" | "service" | "message";
type Errors = Partial<Record<Field, string>>;

/** The shared enquiry rules (lib/enquiry/rules): the API checks exactly the same. */
const validate = (data: Record<Field, string>): Errors => validateContact("blog-enquiry", cleanContact(data));

const fieldCls =
  "peer w-full rounded-none border-0 border-b-2 border-dashed border-[#cdbfa8] bg-transparent px-0 pt-1 pb-1.5 font-inter text-[15px] text-ink-warm outline-none transition-colors placeholder:text-[#ab9f8e] focus:border-solid focus:border-brand-red aria-invalid:border-brand-red disabled:text-stone";
const labelCls = "font-inter text-[10.5px] leading-4 font-medium tracking-[1.4px] text-stone uppercase";

/**
 * The sticky enquiry form: a clipboard pinned beside the story. Name, phone,
 * email (optional), the floor they need and a short message; it checks the
 * fields, shakes when something is missing and stamps "Received" once sent.
 *
 * Sent to POST /api/enquiries (form "blog-enquiry"), with the post's title as
 * the source; the server's field errors and rate-limit message show here too.
 */
export function EnquiryCard({ source, className, compact = false }: { source: string; className?: string; compact?: boolean }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  const shake = (found: Errors) => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) gsap.fromTo(formRef.current, { x: 0 }, { keyframes: { x: [-8, 7, -5, 3, 0] }, duration: 0.45, ease: "power1.out" });
    formRef.current?.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "idle") return;
    const form = new FormData(event.currentTarget);
    const data = Object.fromEntries((["name", "phone", "email", "service", "message"] as Field[]).map((k) => [k, String(form.get(k) ?? "")])) as Record<Field, string>;
    const found = validate(data);
    setErrors(found);
    setFormError("");
    if (Object.keys(found).length) return shake(found);
    setStatus("sending");
    const result = await postJson("/api/enquiries", { form: "blog-enquiry", ...data, sourceTitle: source, page: currentPage(), website: String(form.get("website") ?? "") });
    if (result.ok) return setStatus("sent");
    setStatus("idle");
    if (Object.keys(result.errors).length) {
      setErrors(result.errors as Errors);
      shake(result.errors as Errors);
    } else setFormError(result.message);
  };

  /** Clears a field's error as soon as it's edited. */
  const clear = (event: FormEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name as Field;
    if (errors[name]) setErrors((all) => {
      const rest = { ...all };
      delete rest[name];
      return rest;
    });
    if (formError) setFormError("");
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

              <form ref={formRef} onSubmit={submit} onInput={clear} noValidate aria-labelledby={`${uid}-title`} className="mt-5">
                <fieldset disabled={status !== "idle"} className="grid gap-4">
                  <label htmlFor={id("name")} className="block">
                    <span className={labelCls}>Your name *</span>
                    <input {...a11y("name")} type="text" autoComplete="name" maxLength={80} placeholder="Full name" className={fieldCls} />
                    {err("name")}
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                    <label htmlFor={id("phone")} className="block">
                      <span className={labelCls}>Phone *</span>
                      <input {...a11y("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={18} placeholder="98765 43210 or +971…" className={fieldCls} />
                      {err("phone")}
                    </label>
                    <label htmlFor={id("email")} className="block">
                      <span className={labelCls}>Email</span>
                      <input {...a11y("email")} type="email" autoComplete="email" maxLength={254} placeholder="you@company.com" className={fieldCls} />
                      {err("email")}
                    </label>
                  </div>
                  <label htmlFor={id("service")} className="block">
                    <span className={labelCls}>I need help with *</span>
                    <select {...a11y("service")} defaultValue="" className={cn(fieldCls, "cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%228%22><path d=%22M1 1l5 5 5-5%22 fill=%22none%22 stroke=%22%2367625e%22 stroke-width=%222%22/></svg>')] bg-[length:12px_8px] bg-[right_2px_center] bg-no-repeat pr-6")}>
                      <option value="" disabled>
                        Choose a floor
                      </option>
                      {SERVICE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                    {err("service")}
                  </label>
                  <label htmlFor={id("message")} className="block">
                    <span className={labelCls}>A line about it</span>
                    <textarea {...a11y("message")} rows={compact ? 2 : 3} maxLength={2000} placeholder="Budget, timeline, anything useful" className={cn(fieldCls, "resize-none")} />
                    {err("message")}
                  </label>
                  {/* a honeypot: hidden from people, bots fill it in */}
                  <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                  <CrumpleButton
                    type="submit"
                    aria-busy={status === "sending"}
                    crumple={status === "idle"}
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
                  {formError && (
                    <p role="alert" className="-mt-1 text-center font-inter text-[12.5px] leading-4 font-semibold text-brand-red">
                      {formError}
                    </p>
                  )}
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
