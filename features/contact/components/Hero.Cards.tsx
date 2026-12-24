import type { CSSProperties, ReactNode } from "react";
import { footerContent } from "@/config/footer";
import { cn } from "@/lib/utils/cn";
import { deskCards, type DeskChannel } from "../constants/contact.constants";

/** Each card's own size in px; the scene scales it to fit beside her. */
export const CARD = { w: 300, h: 272 };

/** The keypad, in phone order; `+` is typed on the 0 key. */
export const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"] as const;
const LETTERS: Record<string, string> = { "2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz", "0": "+" };

/** The socials on the Follow card, with their brand colours. */
const BRAND: Record<string, string> = {
  Instagram: "radial-gradient(circle at 30% 110%, #fdcb52 0 25%, #fd5949 45%, #d6249f 65%, #285aeb 95%)",
  LinkedIn: "#0a66c2",
  YouTube: "#e62117",
  Facebook: "#1877f2",
  "X (Twitter)": "#141414",
};
export const SOCIALS = footerContent.social.map((s) => ({ label: s.label === "X (Twitter)" ? "X" : s.label, href: s.href, icon: s.icon.src, brand: BRAND[s.label] }));

/** The route on the Visit card's map (in its 300 × 150 drawing): from you, bottom left, to the studio. */
export const ROUTE = "M28 132 C 60 128, 70 112, 96 104 L 150 86 C 176 78, 182 64, 206 58 L 236 50";
export const PIN = { x: 236, y: 50 };

const ink = "text-[#1b2150]";

function Shell({ k, title, icon, children }: { k: DeskChannel; title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div data-card={k} className="absolute inset-0" style={k === "call" ? undefined : { opacity: 0, visibility: "hidden" }}>
      <div className="relative flex size-full flex-col overflow-hidden rounded-[18px] border-2 border-[#ead9bf] bg-[#fffaf1] font-inter shadow-[0_14px_26px_rgb(61_41_20/0.2)]">
        <div className="flex h-[30px] shrink-0 items-center gap-2 border-b border-[#efe3cf] bg-[#f6ecdc] px-3">
          <span className="flex gap-[5px]">
            {["#d9483b", "#e8b64a", "#9fb59a"].map((c) => (
              <span key={c} className="size-[7px] rounded-full" style={{ background: c }} />
            ))}
          </span>
          <span className="ml-1 flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2px] text-[#6d5a45]">
            {icon}
            {title}
          </span>
        </div>
        <div className="relative min-h-0 flex-1">{children}</div>
      </div>
      {/* the tape that holds it up */}
      <span className="absolute -top-2 left-[calc(50%-34px)] h-[18px] w-[68px] -rotate-3 bg-[#f3e3b5]/85 shadow-[0_1px_2px_rgb(61_41_20/0.15)]" />
    </div>
  );
}

const PhoneIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
  </svg>
);

function CallCard() {
  const { numbers, who } = deskCards.call;
  return (
    <Shell k="call" title="Phone" icon={<PhoneIcon className="size-3 text-[#3c9a5f]" />}>
      <div className="flex h-full flex-col px-4 pt-2.5 pb-3">
        <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#8a7a66]">
          <span>{who}</span>
          <span data-call-status className="rounded-full bg-[#e7f3ea] px-2 py-[2px] text-[#2f7a4b]">
            Connected · 00:03
          </span>
        </div>
        <a data-call-number href={`tel:${numbers[0].dial}`} title={numbers[0].label} tabIndex={-1} className={cn("mt-1 block h-[30px] text-center text-[23px] leading-[30px] font-bold tracking-[0.5px] tabular-nums", ink)}>
          {numbers[0].label}
        </a>
        <div className="mt-1.5 grid grid-cols-3 gap-x-2 gap-y-[5px] px-5">
          {KEYS.map((key) => (
            <span key={key} data-key={key} className="flex h-[25px] items-center justify-center gap-1 rounded-full bg-[#f1e7d8] text-[13px] leading-none font-bold text-[#3d3428]">
              {key}
              {LETTERS[key] && <span className="text-[7px] font-semibold tracking-[0.5px] text-[#a08e78] uppercase">{LETTERS[key]}</span>}
            </span>
          ))}
        </div>
        <div className="mt-auto flex items-center justify-between">
          <span className="relative flex size-[38px] items-center justify-center">
            <span data-ring className="absolute inset-0 rounded-full border-2 border-[#3c9a5f] opacity-0" />
            <span data-ring className="absolute inset-0 rounded-full border-2 border-[#3c9a5f] opacity-0" />
            <span data-call-btn className="relative flex size-full items-center justify-center rounded-full bg-[#3c9a5f] text-white shadow-[0_4px_10px_rgb(60_154_95/0.4)]">
              <PhoneIcon className="size-[18px]" />
            </span>
          </span>
          <a href={`tel:${numbers[1].dial}`} title={`or call ${numbers[1].label}`} tabIndex={-1} className="text-right text-[10.5px] leading-[14px] font-semibold text-[#8a7a66]">
            or call
            <br />
            <span className={cn("text-[12px] font-bold", ink)}>{numbers[1].label}</span>
          </a>
        </div>
      </div>
    </Shell>
  );
}

const MailIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </svg>
);

function EmailCard() {
  const { to, subject, body, href } = deskCards.email;
  const row = "flex items-baseline gap-2 border-b border-[#efe3cf] py-[6px] text-[11.5px]";
  return (
    <Shell k="email" title="New message" icon={<MailIcon className="size-3 text-[#c2603e]" />}>
      <div className="flex h-full flex-col px-4 pt-1 pb-3">
        <div className={row}>
          <span className="w-[46px] shrink-0 font-semibold text-[#a08e78]">To</span>
          <span data-mail-to className={cn("min-h-[15px] truncate font-semibold", ink)}>
            {to}
          </span>
        </div>
        <div className={row}>
          <span className="w-[46px] shrink-0 font-semibold text-[#a08e78]">Subject</span>
          <span data-mail-subject className={cn("min-h-[15px] font-bold", ink)}>
            {subject}
          </span>
        </div>
        <p className="mt-2 min-h-[64px] text-[12px] leading-[17px] text-[#4a4036]">
          <span data-mail-body>{body}</span>
          <span data-caret className="ml-px inline-block h-[13px] w-[1.5px] translate-y-[2px] bg-[#1b2150] opacity-0" />
        </p>
        <div className="mt-auto flex items-center justify-between">
          <span className="flex gap-2 text-[#b3a794]">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.3 3.3 0 0 1 4.7 4.7L10.2 17a1.7 1.7 0 0 1-2.4-2.4L15.5 7" />
            </svg>
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
            </svg>
          </span>
          <a
            data-mail-send
            href={href} title="Send"
            tabIndex={-1}
            className="relative flex h-[32px] items-center gap-1.5 rounded-full bg-linear-to-r from-[#d9483b] to-[#c2603e] px-4 text-[12px] font-bold text-white shadow-[0_4px_10px_rgb(194_96_62/0.35)]"
          >
            Send
            <svg data-mail-plane viewBox="0 0 24 24" className="size-[14px]" fill="currentColor" aria-hidden="true">
              <path d="M2 11.5 21 3l-6.5 18-3.2-7.3z" />
            </svg>
          </a>
        </div>
        {/* the stamp once it's gone */}
        <span
          data-mail-sent
          className="pointer-events-none absolute top-[78px] left-[64px] -rotate-12 rounded-[6px] border-[3px] border-[#3c9a5f] px-3 py-1 text-[22px] leading-none font-black tracking-[2px] text-[#3c9a5f] uppercase opacity-0"
        >
          Sent ✓
        </span>
      </div>
    </Shell>
  );
}

const PinIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z" />
  </svg>
);

function VisitCard() {
  const { name, floor, address, eta, href } = deskCards.visit;
  return (
    <Shell k="visit" title="Maps" icon={<PinIcon className="size-3 text-[#d9483b]" />}>
      <div className="flex h-full flex-col">
        {/* a little map of Sector 142 */}
        <svg viewBox="0 0 300 150" className="block h-[150px] w-full shrink-0" aria-hidden="true">
          <rect width="300" height="150" fill="#eee6d6" />
          <rect x="10" y="8" width="70" height="44" rx="6" fill="#cfe3c6" />
          <rect x="196" y="92" width="92" height="50" rx="6" fill="#cfe3c6" />
          <rect x="104" y="8" width="62" height="34" rx="5" fill="#e3d8c6" />
          <rect x="250" y="10" width="42" height="30" rx="5" fill="#e3d8c6" />
          <rect x="116" y="112" width="60" height="32" rx="5" fill="#e3d8c6" />
          <path d="M150 0 C 140 50, 128 100, 120 150" stroke="#9fc3d9" strokeWidth="9" fill="none" opacity="0.7" />
          {/* the expressway, and the sector roads */}
          <path d="M-10 70 L 310 118" stroke="#fff" strokeWidth="14" />
          <path d="M-10 70 L 310 118" stroke="#f0c36b" strokeWidth="2" strokeDasharray="8 6" />
          <path d="M0 132 H 300 M 96 0 V 150 M 206 0 V 150 M 0 52 H 300" stroke="#fff" strokeWidth="6" />
          <text x="226" y="112" fontSize="8.5" fontWeight="700" fill="#9a8a73" transform="rotate(8.5 226 112)" fontFamily="var(--font-inter), sans-serif">
            NOIDA EXPWY
          </text>
          <text x="14" y="34" fontSize="9" fontWeight="800" fill="#6f8f63" fontFamily="var(--font-inter), sans-serif">
            SECTOR 142
          </text>
          {/* the route, drawn as you go */}
          <path d={ROUTE} stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path data-route d={ROUTE} pathLength={1} stroke="#2f6fd6" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g data-you>
            <circle cx="28" cy="132" r="9" fill="#2f6fd6" opacity="0.2" />
            <circle cx="28" cy="132" r="5" fill="#2f6fd6" stroke="#fff" strokeWidth="2" />
          </g>
          {/* the car on its way */}
          <g data-car opacity="0">
            <rect x="-7" y="-4.5" width="14" height="9" rx="3" fill="#1b2150" />
            <rect x="-2" y="-3.5" width="5" height="7" rx="1.5" fill="#9fc3d9" />
          </g>
          {/* the studio's pin */}
          <g data-pin>
            <ellipse cx={PIN.x} cy={PIN.y + 2} rx="7" ry="2.5" fill="rgb(0 0 0 / 0.22)" />
            <path d={`M${PIN.x} ${PIN.y} c -3 -7 -11 -11 -11 -19 a 11 11 0 0 1 22 0 c 0 8 -8 12 -11 19z`} fill="#d9483b" stroke="#fff" strokeWidth="1.6" />
            <text x={PIN.x} y={PIN.y - 16.5} textAnchor="middle" fontSize="7" fontWeight="900" fill="#fff" fontFamily="var(--font-inter), sans-serif">
              CTM
            </text>
          </g>
        </svg>
        <div data-visit-info className="flex flex-1 items-center gap-3 px-4 pb-1">
          <div className="min-w-0 flex-1">
            <p className={cn("truncate text-[13px] leading-[17px] font-bold", ink)}>{name}</p>
            <p className="text-[11px] leading-[15px] font-semibold text-[#c2603e]">{floor}</p>
            <p className="truncate text-[10.5px] leading-[15px] text-[#8a7a66]">{address}</p>
          </div>
          <a
            data-directions
            href={href} title={eta}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            className="flex shrink-0 flex-col items-center rounded-[12px] bg-[#2f6fd6] px-3 py-1.5 text-white shadow-[0_4px_10px_rgb(47_111_214/0.35)]"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
              <path d="m21.7 11.3-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4zM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5z" />
            </svg>
            <span className="text-[10.5px] leading-[13px] font-bold">{eta}</span>
          </a>
        </div>
      </div>
    </Shell>
  );
}

function FollowCard() {
  return (
    <Shell k="follow" title="Follow us" icon={<span className="text-[11px] text-[#d9483b]">♥</span>}>
      <div className="flex h-full flex-col px-3.5 pt-2 pb-2.5">
        <div className="mb-1 flex items-center gap-2">
          <span className="flex size-[26px] items-center justify-center rounded-full bg-[#1b2150] text-[8.5px] font-black tracking-[0.3px] text-white">CTM</span>
          <span className={cn("text-[12.5px] font-bold", ink)}>{deskCards.follow.handle}</span>
        </div>
        <ul className="flex flex-1 flex-col justify-between">
          {SOCIALS.map((s) => (
            <li key={s.label} data-row className="relative flex items-center gap-2.5">
              <span className="flex size-[24px] shrink-0 items-center justify-center rounded-[7px]" style={{ background: s.brand }}>
                <span className="size-[14px] bg-white" style={{ mask: `url(${s.icon}) center / contain no-repeat`, WebkitMask: `url(${s.icon}) center / contain no-repeat` } as CSSProperties} />
              </span>
              <span className="flex-1 text-[12px] font-semibold text-[#4a4036]">{s.label}</span>
              <a
                data-follow-btn
                href={s.href} title={`Follow us on ${s.label}`}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={-1}
                className="relative grid h-[24px] w-[84px] place-items-center overflow-hidden rounded-full bg-[#ece3d4] text-[11px] font-bold"
              >
                <span data-follow-off className="col-start-1 row-start-1 rounded-full text-white opacity-0">
                  Follow
                </span>
                <span data-follow-on className="col-start-1 row-start-1 text-[#3d3428]">
                  Following ✓
                </span>
              </a>
              <span data-heart className="pointer-events-none absolute top-0 right-[34px] text-[14px] text-[#d9483b] opacity-0">
                ♥
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}

/**
 * The four cards that pop out of her laptop, drawn finished (the Call card
 * showing): the scene types, dials, draws the route and follows over them
 * through their `data-*` hooks. Their links are mouse-only shortcuts: the
 * chips and the link under the picture are the keyboard-reachable version.
 */
export function DeskCards() {
  return (
    <div aria-hidden="true" className="relative" style={{ width: CARD.w, height: CARD.h }}>
      <CallCard />
      <EmailCard />
      <VisitCard />
      <FollowCard />
    </div>
  );
}
