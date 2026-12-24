import Image from "next/image";
import { siteConfig } from "@/config/site";
import { footerContent } from "@/config/footer";
import { Tape } from "@/features/about/components/Paper";
import { cn } from "@/lib/utils/cn";
import { IconArrow, IconPhone, IconWhatsApp } from "./Icons";

const telHref = `tel:${siteConfig.contact.phone.replace(/[^+\d]/g, "")}`;

/** "Rather talk?": the phone number and WhatsApp on a navy index card. */
export function CallCard({ className }: { className?: string }) {
  return (
    <div data-side-card className={cn("relative", className)}>
      <div className="relative overflow-hidden rounded-[10px] bg-marker-navy px-5 pt-5 pb-5 text-white shadow-[0_12px_26px_rgb(30_40_60/0.25)]">
        <span aria-hidden="true" className="absolute -top-10 -right-10 size-32 rounded-full bg-white/6" />
        <p className="font-typewriter text-[10.5px] font-bold tracking-[1.4px] text-white/70 uppercase">Rather talk?</p>
        <p className="mt-1.5 text-[21px] leading-[26px] font-bold tracking-[-0.3px]">Call the front desk</p>
        <a
          href={telHref} title={siteConfig.contact.phone}
          className="group/call mt-4 flex items-center gap-3 rounded-[8px] bg-white/10 px-3 py-2.5 outline-none transition-colors hover:bg-white/16 focus-visible:ring-2 focus-visible:ring-white"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover/call:rotate-12">
            <IconPhone className="size-5" />
          </span>
          <span>
            <span className="block font-typewriter text-[10px] font-bold tracking-[1.2px] text-white/65 uppercase">Mon – Sat · 10 am – 7 pm</span>
            <span className="block font-inter text-[17px] font-bold tracking-[0.2px] tabular-nums">{siteConfig.contact.phone}</span>
          </span>
        </a>
        <a
          href={siteConfig.contact.whatsappUrl} title="Chat on WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
          className="group/wa mt-2.5 flex items-center justify-between rounded-[8px] px-3 py-2 font-inter text-[14px] font-semibold text-white/90 outline-none transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white"
        >
          <span className="flex items-center gap-2.5">
            <IconWhatsApp className="size-5 text-[#4fd97f]" />
            Chat on WhatsApp
          </span>
          <IconArrow className="size-4 transition-transform duration-300 group-hover/wa:translate-x-1" />
        </a>
      </div>
      <Tape width={64} rotate={-4} className="-top-2.5 left-6" />
    </div>
  );
}

/** "Follow the agency": the studio's social profiles on paper tiles. */
export function FollowCard({ className }: { className?: string }) {
  return (
    <div data-side-card className={cn("relative rounded-[10px] bg-notepaper px-5 pt-5 pb-5 shadow-[0_10px_22px_rgb(61_41_20/0.14)]", className)}>
      <p className="font-typewriter text-[10.5px] font-bold tracking-[1.4px] text-stone uppercase">Connect with us</p>
      <p className="mt-1.5 text-[19px] leading-6 font-bold tracking-[-0.3px] text-ink-warm">Follow the agency</p>
      <ul className="mt-4 flex flex-wrap gap-2.5">
        {footerContent.social.map((s, i) => (
          <li key={s.label}>
            <a
              href={s.href} title={`Creative Thinks Media on ${s.label}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Creative Thinks Media on ${s.label}`}
              className={cn(
                "flex size-11 items-center justify-center rounded-[8px] border-2 border-[#e6d9c4] bg-index-card shadow-[0_3px_6px_rgb(61_41_20/0.1)] outline-none transition-[translate,rotate,border-color] duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:border-brand-red focus-visible:ring-2 focus-visible:ring-brand-red",
                i % 2 ? "hover:rotate-6" : "hover:-rotate-6",
              )}
            >
              <Image src={s.icon} alt={`Creative Thinks Media on ${s.label}`} title={`Creative Thinks Media on ${s.label}`} aria-hidden="true" width={20} height={20} className="size-5" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
