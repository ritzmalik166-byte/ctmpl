import Container from "@/components/ui/Container";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, paperColors, Pin } from "@/features/about/components/Paper";
import { Eyebrow, SectionHeading } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { contactInfo } from "../constants/contact.constants";

/**
 * 02 · Contact info (Figma 316:2086): visit, call or write, each on a pinned
 * paper card with a hand-written link at the foot.
 */
function ContactInfoSection() {
  const { eyebrow, headline, cards } = contactInfo;

  return (
    <section className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-24 lg:h-[620px] lg:pt-[94px] lg:pb-0`}>
        <Eyebrow>{eyebrow}</Eyebrow>
        <SectionHeading headline={headline} className="lg:max-w-[800px]" />

        <ul className="mt-14 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:mt-[56px] lg:grid-cols-[396px_396px_396px] lg:justify-between">
          {cards.map((card) => (
            <li key={card.title} className="relative">
              <div
                className={cn("flex min-h-[250px] flex-col rounded-[4px] px-7 pt-7 pb-6 shadow-[0_10px_24px_rgb(61_41_20/0.13)]", paperColors[card.color])}
                style={{ rotate: `${card.rotate}deg` }}
              >
                <p className="font-typewriter text-xs leading-[13.5px] font-bold tracking-[1.4px] text-terracotta-deep uppercase">{card.label}</p>
                <h3 className="mt-2.5 text-[28px] leading-[34.2px] font-bold text-ink-warm">{card.title}</h3>
                <address className="mt-3.5 font-inter text-[17px] leading-[26px] font-semibold break-words text-[#4d4640] not-italic">
                  {card.lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </address>
                <a
                  href={card.link.href}
                  {...(card.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`${HANDWRITING} mt-auto pt-6 text-2xl leading-[30.2px] font-bold text-terracotta-deep hover:underline`}
                >
                  {card.link.label}
                </a>
              </div>
              <Pin color={card.pin} className="-top-px left-[calc(50%-7px)]" />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

export default ContactInfoSection;
