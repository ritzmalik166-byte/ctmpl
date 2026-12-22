"use client";

import { createContext, useContext, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { navigationCopy } from "@/config/navigation";
import { CrumpleButton } from "@/components/ui/CrumpleButton";
import { PaperLoader } from "@/components/ui/PaperLoader";
import { cn } from "@/lib/utils/cn";
import { cleanContact, validateContact } from "@/lib/enquiry/rules";
import { currentPage, postJson } from "@/lib/enquiry/client";

type Status = "idle" | "sending" | "sent";
type Pad = { status: Status; errors: Record<string, string>; message: string };
const PadStatus = createContext<Pad>({ status: "idle", errors: {}, message: "" });

const FIELDS = ["name", "phone", "email", "message"] as const;

/**
 * "Letters to the editor": the spiral letter pad in the menu is the quick
 * contact form (name, email, phone, message). It's checked (a name, a phone or
 * an email, and a few lines) and sent to POST /api/enquiries (form
 * "menu-letter"); the first problem shows in pencil-red just above the button.
 * Once it's in, a SENT! stamp lands on the pad with a thank-you.
 */
export function LetterPad({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");

  const focusFirst = (form: HTMLFormElement, found: Record<string, string>) => {
    const first = FIELDS.find((f) => found[f]);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status !== "idle") return;
    const form = event.currentTarget;
    const raw = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const found = validateContact("menu-letter", cleanContact(raw));
    setErrors(found);
    setMessage("");
    if (Object.keys(found).length) return focusFirst(form, found);
    setStatus("sending");
    const result = await postJson("/api/enquiries", { form: "menu-letter", ...raw, page: currentPage() });
    if (result.ok) return setStatus("sent");
    setStatus("idle");
    setErrors(result.errors);
    setMessage(result.message);
    focusFirst(form, result.errors);
  };

  /** A field's error goes as soon as it's edited. */
  const clear = (event: FormEvent<HTMLFormElement>) => {
    const name = (event.target as HTMLInputElement).name;
    if (errors[name]) setErrors((all) => {
      const rest = { ...all };
      delete rest[name];
      return rest;
    });
    if (message) setMessage("");
  };

  return (
    <PadStatus.Provider value={{ status, errors, message }}>
      <form onSubmit={submit} onInput={clear} noValidate aria-label={navigationCopy.formTitle} className={className} style={style}>
        <fieldset disabled={status !== "idle"} className="contents">
          {children}
          {/* a honeypot: hidden from people, bots fill it in */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        </fieldset>
        {status === "sent" && (
          <div role="status" className="absolute inset-x-[18px] top-[96px] bottom-[18px] flex animate-[service-in_0.45s_ease-out] flex-col items-center justify-center gap-3 bg-[#fffdf6] text-center">
            <span className="-rotate-6 rounded-sm border-[3px] border-[#d16a42] px-3 py-1 font-typewriter text-[22px] leading-none font-bold tracking-[0.2em] text-[#d16a42] uppercase">Sent!</span>
            <p className="font-instrument text-[20px] leading-tight font-bold text-[#2b2825]">{navigationCopy.sent.title}</p>
            <p className="max-w-[220px] font-inter text-[15px] leading-[1.35] font-semibold text-[#3b3a6b]">{navigationCopy.sent.text}</p>
          </div>
        )}
      </form>
    </PadStatus.Provider>
  );
}

/** A line on the pad you write on: the placeholder in pencil-grey hand, what you write in ink. */
export function PadField({ name, placeholder, multiline, style }: { name: string; placeholder: string; multiline: boolean; style: CSSProperties }) {
  const { errors } = useContext(PadStatus);
  const invalid = errors[name] ? true : undefined;
  const field =
    "absolute left-[2px] w-[calc(100%-2px)] resize-none bg-transparent text-[#2b2825] outline-none placeholder:text-(--ph) focus:placeholder:opacity-60";
  const { color, ...type } = style;
  const vars = { ...type, "--ph": color } as CSSProperties;
  const kind = name === "email" ? "email" : name === "phone" ? "tel" : "text";
  const autoComplete = name === "email" ? "email" : name === "phone" ? "tel" : name === "name" ? "name" : undefined;
  return multiline ? (
    <textarea name={name} aria-label={name} aria-invalid={invalid} maxLength={2000} placeholder={placeholder} rows={3} className={`${field} top-[1.6px] h-[92px] leading-[30px]`} style={vars} />
  ) : (
    <input name={name} aria-label={name} aria-invalid={invalid} type={kind} autoComplete={autoComplete} maxLength={name === "email" ? 254 : name === "phone" ? 18 : 80} placeholder={placeholder} className={`${field} top-[4px] h-[26px] leading-[25.2px]`} style={vars} />
  );
}

/**
 * "Send it in": the pad's button, with the paper crumple hover of the site's
 * other buttons (as on the meeting request form's): crushed, it flips to cream
 * with an orange edge and dark text, shedding paper bits; it pulses while
 * sending. (Its Figma look comes in inline styles, so the flipped look overrides
 * them with !important.)
 */
export function PadSubmit({ className, style, children }: { className?: string; style?: CSSProperties; children: ReactNode }) {
  const { status, errors, message } = useContext(PadStatus);
  const problem = FIELDS.map((f) => errors[f]).find(Boolean) ?? message;
  const top = typeof style?.top === "number" ? style.top : null;
  return (
    <>
      {/* the first problem, in red pencil in the gap just above the button */}
      {problem && top !== null && (
        <p role="alert" className="absolute truncate font-inter text-[11.5px] leading-[14px] font-semibold text-[#c7412f]" style={{ left: style?.left, top: top - 17, width: style?.width }} title={problem}>
          {problem}
        </p>
      )}
    <CrumpleButton
      type="submit"
      aria-busy={status === "sending"}
      crumple={status === "idle"}
      chunkColors={["#d16a42", "var(--color-paper-cream)", "#b95534"]}
      className={cn(
        className,
        "cursor-pointer overflow-clip p-0 transition-[scale,translate] duration-200 hover:-translate-y-0.5 active:scale-[0.99] disabled:cursor-wait",
        "data-flipped:bg-paper-cream! data-flipped:bg-none! data-flipped:shadow-[inset_0_0_0_1.5px_#d16a42]! data-flipped:[&_p]:text-ink-soft! data-flipped:[&_path]:fill-[#d16a42]",
        // (its label and plane are placed from the button's top left: the wrapper round them fills the button)
        "[&>span:last-child]:absolute [&>span:last-child]:inset-0 [&>span:last-child]:block",
        status === "sending" && "cursor-wait"
      )}
      style={style}
    >
      {status === "sending" ? (
        <span className="absolute inset-0 flex items-center justify-center gap-2 font-inter text-[15px] font-bold text-white">
          <PaperLoader />
          Sending…
        </span>
      ) : (
        children
      )}
    </CrumpleButton>
    </>
  );
}
