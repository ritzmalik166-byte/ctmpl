import Container from "@/components/ui/Container";
import AboutReveal from "./About.Reveal";
import { DESKTOP_FIT } from "../constants/about.layout";
import { testimonialsContent, type Testimonial } from "../constants/about.constants";
import { Note, PaperWall, Pin } from "./Paper";
import { BodyText, Eyebrow, SectionHeading } from "./SectionIntro";
import TestimonialsArjun from "./Testimonials.Arjun";

/** 09 · Testimonials: five clients' words pinned up, and Arjun asking for yours (Figma 286:316). */
function TestimonialsSection() {
  const { eyebrow, headline, intro, testimonials } = testimonialsContent;

  return (
    <AboutReveal kind="testimonials" id="testimonials" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="sage" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-12 lg:pt-[94px] lg:pb-20`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between lg:gap-12">
          <div className="lg:max-w-[calc(620px*var(--hs))]">
            <Eyebrow data-head="label">{eyebrow}</Eyebrow>
            <SectionHeading data-head="heading" headline={headline} />
          </div>
          <BodyText data-head="lead" className="lg:mt-[46px] lg:w-[calc(520px*var(--hs))] lg:shrink-0 lg:mr-[18.5px]">
            {intro}
          </BodyText>
        </div>

        {/* three columns of 396 px cards; each nudged to its pinned place */}
        <ul className="mt-14 grid items-start justify-items-center gap-x-6 gap-y-12 md:grid-cols-2 lg:mt-[19.2px] lg:grid-cols-3 lg:gap-x-[24.5px] lg:gap-y-[14.3px]">
          {testimonials.map((testimonial) => (
            <TestimonialCard key={testimonial.name} testimonial={testimonial} />
          ))}
          <li
            data-ab-group="arjun"
            data-ab-drift="-18"
            className="md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-start-2 lg:translate-x-[67.5px] lg:-translate-y-[2.5px] lg:justify-self-start"
          >
            <TestimonialsArjun />
          </li>
        </ul>
      </Container>
    </AboutReveal>
  );
}

/** A testimonial on an index card, pinned at the top centre. */
function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <li data-ab-group="quote-card" className={`relative w-full max-w-[396px] wide-zoom ${testimonial.offset}`}>
      <Note
        data-ab="sticky"
        data-ab-hover=""
        color="card"
        rotate={testimonial.rotate}
        className="flex flex-col px-7 pt-[70px] pb-4"
        style={{ minHeight: testimonial.height }}
      >
        <span aria-hidden="true" className="absolute top-1.5 left-6 text-[64px] leading-normal font-bold text-brand-red">
          “
        </span>
        <blockquote className="mb-5 font-inter text-[15.5px] leading-[24.5px] text-stone">{testimonial.quote}</blockquote>
        <span aria-hidden="true" className="mt-auto block h-px w-full max-w-[340px] bg-[#e2d6c3]" />
        <p className="mt-[15px] text-lg leading-[22px] font-bold text-ink-warm">{testimonial.name}</p>
        <p className="mt-1 font-typewriter text-xs leading-[14px] font-bold tracking-[1px] text-terracotta-deep uppercase">{testimonial.role}</p>
      </Note>
      <Pin
        data-ab="pin"
        color="navy"
        style={{
          left: `calc(50% - ${198 - testimonial.pinAt.left}px)`,
          top: testimonial.pinAt.top,
        }}
      />
    </li>
  );
}

export default TestimonialsSection;
