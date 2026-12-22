"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SplitText } from "gsap/SplitText";
import { CrumpleButton } from "@/components/ui/CrumpleButton";
import { Tape } from "@/features/about/components/Paper";
import { PaperLoader } from "@/components/ui/PaperLoader";
import { cn } from "@/lib/utils/cn";
import { currentPage, postJson } from "@/lib/enquiry/client";
import { validateNewsletter } from "@/lib/enquiry/rules";
import { inTray } from "../constants/blog.constants";

gsap.registerPlugin(useGSAP, SplitText);

/** The site's "gradient" pill (see ButtonLink), as a real submit button. */
const GRADIENT_PILL =
  "inline-flex h-11 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-full bg-linear-to-b from-[#d16a42] to-[#b95534] px-[35px] font-inter text-sm font-bold text-white drop-shadow-[0_6px_7px_rgba(61,41,20,0.18)] transition-[scale] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal-blue disabled:cursor-default disabled:opacity-70 data-flipped:bg-paper-cream data-flipped:bg-none data-flipped:text-ink-soft";
const CHUNKS = ["#d16a42", "var(--color-paper-cream)", "#b95534"] as const;

/** The letters already waiting in the tray (bottom to top). */
const LETTERS = [
  { paper: "bg-notepaper", rotate: -5, x: 0, y: 0, lines: true },
  { paper: "bg-note-blue", rotate: 4, x: 4, y: -8, envelope: true },
  { paper: "bg-note-yellow", rotate: -2, x: -6, y: -16, lines: true },
  { paper: "bg-index-card", rotate: 6, x: 8, y: -24, lines: true },
] as const;

/** posting: the address is going to the server; sending: it's in, the letter flies to the tray. */
type Status = "idle" | "posting" | "sending" | "sent";

/**
 * The in-tray desk: the sign-up strip on the left (under the section's
 * header) and the wire in-tray on the right.
 *
 * The email is checked (lib/enquiry/rules) and sent to POST /api/enquiries
 * (form "newsletter"; the button shows paper loading meanwhile). Once it's in, the address is typed
 * onto a letter, the letter folds into an envelope, a stamp thumps on, and it
 * flies into the tray, which bounces as it lands; then the thanks note shows.
 * An invalid email (or the server saying no: already rate-limited, offline…)
 * shakes the strip and a red handwritten note says why.
 * The entrance and the tray's hover are in InTray.Reveal.
 */
function InTrayDesk({ header }: { header: ReactNode }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [thanks, setThanks] = useState<string>(inTray.thanks);
  const ref = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const errorId = useId();

  const { contextSafe } = useGSAP({ scope: ref });

  const q = (name: string) => ref.current?.querySelector<HTMLElement>(`[data-tray="${name}"]`) ?? null;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const complain = (message: string) => {
    setError(message);
    if (reduced()) return;
    const strip = q("strip");
    const note = q("error");
    if (strip) gsap.fromTo(strip, { x: 0 }, { keyframes: { x: [-11, 9, -7, 5, -2, 0] }, duration: 0.5, ease: "none", clearProps: "transform" });
    if (note) gsap.fromTo(note, { clipPath: "inset(-20% 100% -20% 0%)" }, { clipPath: "inset(-20% -2% -20% 0%)", duration: 0.55, ease: "power1.inOut", clearProps: "clipPath" });
  };

  const send = (address: string) => {
    const flyer = q("flyer");
    const sheet = q("sheet");
    const typed = q("email");
    const envelope = q("envelope");
    const flap = q("flap");
    const stamp = q("stamp");
    const tray = q("tray");
    const arrival = q("arrival");
    if (reduced() || !flyer || !sheet || !typed || !envelope || !flap || !stamp || !tray) {
      if (arrival) gsap.set(arrival, { autoAlpha: 1 });
      setStatus("sent");
      return;
    }

    setStatus("sending");
    typed.textContent = address;
    const split = SplitText.create(typed, { type: "chars", aria: "auto" });

    const tl = gsap.timeline({
      onComplete: () => {
        split.revert();
        gsap.set([flyer, sheet, envelope, flap, stamp], { clearProps: "all" });
        setStatus("sent");
      },
    });

    // the letter comes up off the strip and the address is typed onto it
    tl.fromTo(flyer, { autoAlpha: 0, y: 30, scale: 0.9 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.8)" })
      .from(split.chars, { autoAlpha: 0, duration: 0.01, stagger: Math.min(0.04, 0.9 / split.chars.length), ease: "none" }, 0.35);

    // it folds up into an envelope, the flap closes, the stamp thumps on
    const fold = tl.duration() + 0.25;
    tl.to(sheet, { scaleY: 0.5, transformOrigin: "50% 0%", duration: 0.35, ease: "power2.in" }, fold)
      .fromTo(envelope, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, fold + 0.25)
      .set(sheet, { autoAlpha: 0 }, fold + 0.45)
      .fromTo(flap, { scaleY: -1, transformOrigin: "50% 0%" }, { scaleY: 1, duration: 0.45, ease: "back.out(1.6)" }, fold + 0.4)
      .fromTo(stamp, { autoAlpha: 0, scale: 2.6, rotation: -35 }, { autoAlpha: 1, scale: 1, rotation: 8, duration: 0.35, ease: "back.out(2.6)" }, fold + 0.85)
      .to(flyer, { keyframes: { y: [0, 4, 0] }, duration: 0.18 }, fold + 1.1);

    // and flies into the tray on an arc
    const fly = fold + 1.45;
    tl.add(() => {
      const from = flyer.getBoundingClientRect();
      const to = tray.getBoundingClientRect();
      const dx = to.left + to.width / 2 - (from.left + from.width / 2);
      const dy = to.top + to.height * 0.42 - (from.top + from.height / 2);
      gsap
        .timeline()
        .to(flyer, { x: dx, duration: 1, ease: "power1.inOut" }, 0)
        .to(flyer, { y: Math.min(dy, 0) - 90, duration: 0.45, ease: "power2.out" }, 0)
        .to(flyer, { y: dy, duration: 0.55, ease: "power2.in" }, 0.45)
        .to(flyer, { rotation: 18, scale: 0.42, duration: 1, ease: "power1.in" }, 0)
        .to(flyer, { autoAlpha: 0, duration: 0.12 }, 0.9);
    }, fly);

    // the tray bounces and the new letter is on top of the pile
    const land = fly + 1;
    tl.to(tray, { keyframes: { scaleY: [0.92, 1.05, 1], scaleX: [1.04, 0.98, 1] }, transformOrigin: "50% 100%", duration: 0.5, ease: "power1.out", clearProps: "transform" }, land);
    if (arrival) tl.fromTo(arrival, { autoAlpha: 0, y: -50 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "bounce.out" }, land);
  };


  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status !== "idle") return;
    // wrapped at event time, so the tweens belong to this component's GSAP context (reverted on unmount)
    const safeComplain = contextSafe(complain);
    const address = email.trim().toLowerCase();
    const found = validateNewsletter(address);
    if (found.email) return safeComplain(found.email);
    setError("");
    setStatus("posting");
    const honeypot = String(new FormData(e.currentTarget).get("website") ?? "");
    const result = await postJson("/api/enquiries", { form: "newsletter", email: address, page: currentPage(), website: honeypot });
    if (!result.ok) {
      setStatus("idle");
      return safeComplain(result.errors.email ?? result.message);
    }
    setThanks(result.message.startsWith("You're already") ? result.message : inTray.thanks);
    contextSafe(send)(address);
  };

  // the thanks note pops on
  useGSAP(
    () => {
      if (status !== "sent" || reduced()) return;
      const thanks = q("thanks");
      if (thanks) gsap.fromTo(thanks, { autoAlpha: 0, scale: 0.8, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 0.6, ease: "back.out(2)", clearProps: "transform" });
    },
    { dependencies: [status], scope: ref },
  );

  return (
    <div ref={ref} data-tray="desk" className="relative grid items-center gap-16 lg:grid-cols-[minmax(0,calc(560px*var(--hs)))_minmax(0,1fr)] lg:gap-12">
      <div>
        {header}

        {status === "sent" ? (
          <div data-tray="thanks" role="status" className="relative mt-10 max-w-[460px] wide-zoom rounded-[4px] bg-note-yellow px-7 pt-8 pb-7 shadow-[0_6px_14px_rgb(61_41_20/0.18)]" style={{ rotate: "-1.5deg" }}>
            <Tape width={80} rotate={3} className="-top-2.5 left-[calc(50%-40px)]" />
            <p className="font-instrument text-2xl leading-8 font-bold text-marker-navy">{thanks}</p>
            <button
              type="button"
              onClick={() => {
                setEmail("");
                setStatus("idle");
              }}
              className="mt-4 cursor-pointer font-typewriter text-xs font-bold tracking-[1px] text-terracotta-deep uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marker-navy"
            >
              Add another email →
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="relative mt-10 max-w-[calc(560px*var(--hs))]">
            <div
              data-tray="strip"
              className="relative rounded-[4px] bg-notepaper px-5 pt-4 pb-5 shadow-[0_6px_14px_rgb(61_41_20/0.15)] sm:px-6"
              style={{ rotate: "-0.6deg" }}
            >
              <Tape width={60} rotate={-8} className="-top-2 -left-3" />
              <Tape width={60} rotate={7} className="-top-2 -right-3" />
              <label htmlFor={inputId} className="font-inter text-[11px] font-medium tracking-[1.2px] text-terracotta-deep uppercase">
                Your email
              </label>
              <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end">
                <input
                  id={inputId}
                  type="email"
                  name="email"
                  autoComplete="email"
                  inputMode="email"
                  maxLength={254}
                  value={email}
                  placeholder={inTray.placeholder}
                  disabled={status !== "idle"}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={errorId}
                  className="min-w-0 flex-1 border-0 border-b-2 border-dashed border-marker-navy/35 bg-transparent py-2 font-inter text-[15px] font-normal text-marker-navy placeholder:text-stone/55 focus:border-marker-navy focus:outline-none"
                />
                <CrumpleButton type="submit" aria-busy={status === "posting"} chunkColors={CHUNKS} crumple={status === "idle"} disabled={status !== "idle"} className={cn(GRADIENT_PILL, "gap-2 aria-busy:cursor-wait")}>
                  {status === "posting" ? (
                    <>
                      <PaperLoader />
                      Posting…
                    </>
                  ) : status === "sending" ? (
                    "Posted!"
                  ) : (
                    inTray.button
                  )}
                </CrumpleButton>
              </div>

              {/* the letter that's typed, folded and posted (hidden until sending) */}
              <div
                data-tray="flyer"
                aria-hidden="true"
                className="pointer-events-none invisible absolute bottom-[calc(100%+14px)] left-[calc(50%-120px)] z-30 h-[150px] w-[240px]"
              >
                <div data-tray="sheet" className="absolute inset-0 rounded-[3px] bg-index-card px-4 pt-3 shadow-[0_6px_14px_rgb(61_41_20/0.22)] bg-[repeating-linear-gradient(to_bottom,transparent_0_21px,rgb(183_205_224/0.5)_21px_22px)]">
                  <p className="font-typewriter text-[10px] font-bold tracking-[1px] text-terracotta-deep uppercase">To: the CTM desk</p>
                  <p className="mt-2 font-typewriter text-[10px] text-stone">Please add</p>
                  <p data-tray="email" className="mt-1 truncate font-typewriter text-[13px] font-bold text-marker-navy" />
                  <p className="mt-1 font-typewriter text-[10px] text-stone">to the notes. Thanks!</p>
                </div>
                <div data-tray="envelope" className="invisible absolute inset-0 overflow-hidden rounded-[3px] bg-[#f3dcc2] shadow-[0_6px_14px_rgb(61_41_20/0.22)]">
                  {/* the envelope's back seams */}
                  <span className="absolute inset-0 bg-[#ead0b2] [clip-path:polygon(0_100%,50%_45%,100%_100%)]" />
                  <span data-tray="flap" className="absolute inset-x-0 top-0 h-[58%] bg-[#e2bd7f] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
                  <span
                    data-tray="stamp"
                    className="invisible absolute top-2.5 right-2.5 flex h-11 w-9 items-center justify-center border-2 border-dashed border-white bg-brand-red font-instrument text-[11px] leading-none font-bold text-white"
                  >
                    CTM
                  </span>
                </div>
              </div>
            </div>
            <p
              id={errorId}
              data-tray="error"
              role="alert"
              className="mt-3 min-h-8 font-instrument text-xl font-bold text-marker-red"
              style={{ rotate: "-1deg" }}
            >
              {error}
            </p>
            {/* a honeypot: hidden from people, bots fill it in */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />
          </form>
        )}
      </div>

      {/* the wire in-tray, letters waiting in it */}
      <div aria-hidden="true" className="relative mx-auto w-full max-w-[calc(460px*var(--hs))]">
        <div data-tray="tray" className="relative aspect-460/340 w-full">
          {/* shadow on the desk */}
          <span className="absolute inset-x-[4%] bottom-[2%] h-[7%] rounded-[50%] bg-[rgb(61_41_20/0.18)] blur-[6px]" />
          {/* back wall of the basket */}
          <span className="absolute inset-x-[7%] top-[34%] bottom-[8%] rounded-md border-[3px] border-[#55656e] bg-[repeating-linear-gradient(90deg,#55656e_0_2px,transparent_2px_22px),repeating-linear-gradient(0deg,#55656e_0_2px,transparent_2px_22px)] opacity-70" />

          {/* the letters */}
          {LETTERS.map((letter, i) => (
            <span
              key={i}
              data-tray="letter"
              className={cn("absolute left-[16%] h-[44%] w-[68%] rounded-[3px] shadow-[0_3px_6px_rgb(61_41_20/0.2)]", letter.paper)}
              style={{ bottom: `${20 - letter.y / 10}%`, translate: `${letter.x}px 0`, rotate: `${letter.rotate}deg`, zIndex: i + 1 }}
            >
              {"lines" in letter && (
                <span className="absolute inset-x-[10%] top-[16%] h-[60%] bg-[repeating-linear-gradient(to_bottom,rgb(48_67_92/0.25)_0_2px,transparent_2px_12px)]" />
              )}
              {"envelope" in letter && <span className="absolute inset-x-0 top-0 h-[55%] bg-[#b9cfe6] [clip-path:polygon(0_0,100%_0,50%_100%)]" />}
            </span>
          ))}
          {/* a just-posted letter (shown when one is sent) */}
          <span
            data-tray="arrival"
            className="invisible absolute left-[20%] z-10 h-[40%] w-[62%] overflow-hidden rounded-[3px] bg-[#f3dcc2] shadow-[0_3px_6px_rgb(61_41_20/0.22)]"
            style={{ bottom: "26%", rotate: "-3deg" }}
          >
            <span className="absolute inset-x-0 top-0 h-[58%] bg-[#e2bd7f] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <span className="absolute top-[10%] right-[6%] h-[34%] w-[13%] border-2 border-dashed border-white bg-brand-red" />
          </span>

          {/* front of the basket, over the letters */}
          <span className="absolute inset-x-[4%] bottom-[6%] z-20 h-[38%] rounded-b-lg border-[3px] border-t-0 border-[#46545c] bg-[repeating-linear-gradient(90deg,#46545c_0_3px,transparent_3px_20px),repeating-linear-gradient(0deg,#46545c_0_3px,transparent_3px_20px)]">
            <span className="absolute inset-x-[-3px] -top-1.5 h-2.5 rounded-full bg-linear-to-b from-[#7d8f97] to-[#46545c]" />
            <span className="absolute top-[34%] left-[calc(50%-34px)] flex h-8 w-[68px] items-center justify-center rounded-[3px] border-2 border-[#a8844f] bg-linear-to-b from-[#e2c48f] to-[#c9a472] font-typewriter text-sm font-bold tracking-[3px] text-[#3a3128] shadow-[0_2px_3px_rgb(0_0_0/0.3)]">
              IN
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default InTrayDesk;
