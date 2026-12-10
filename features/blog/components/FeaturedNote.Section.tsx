import type { CSSProperties } from "react";
import Container from "@/components/ui/Container";
import ButtonLink from "@/components/ui/ButtonLink";
import { HANDWRITING } from "@/components/website/shared/handwriting";
import { PaperWall, Tape } from "@/features/about/components/Paper";
import { Eyebrow } from "@/features/about/components/SectionIntro";
import { DESKTOP_FIT } from "@/features/about/constants/about.layout";
import { cn } from "@/lib/utils/cn";
import { featuredNote } from "../constants/blog.constants";

/** The empty picture slot's icon (Figma "featured image (replace)"). */
function ImageIcon() {
  return (
    <span aria-hidden="true" className="relative block h-10 w-[52px] rounded-[4px] border-2 border-[#b9a98f]">
      <span className="absolute top-2 left-2.5 size-2.5 rounded-full bg-[#b9a98f]" />
    </span>
  );
}

/**
 * 02 · Featured note (Figma 316:1441): the latest post on a taped-up card, its
 * picture on the left and its category, title, excerpt, button and byline on
 * the right; the topics to browse by below.
 */
function FeaturedNoteSection() {
  const { eyebrow, post, readNote, topics } = featuredNote;

  return (
    <section id="latest-note" className="relative scroll-mt-20 overflow-hidden bg-paper-wall">
      <PaperWall tint="cream" />

      <Container className={`${DESKTOP_FIT} relative pt-20 pb-20 lg:h-[780px] lg:pt-[90px] lg:pb-0`}>
        <Eyebrow>{eyebrow}</Eyebrow>

        <article className="relative mt-8 grid gap-8 rounded-[10px] bg-index-card p-5 shadow-[0_10px_24px_rgb(61_41_20/0.13)] lg:mt-[33px] lg:h-[500px] lg:grid-cols-[600px_520px] lg:gap-12">
          <div className="grid aspect-[600/460] place-items-center rounded-[6px] bg-[#e9dfcf] lg:aspect-auto">
            <ImageIcon />
          </div>

          <div className="pb-5 lg:pt-10 lg:pb-0">
            <p className="font-typewriter text-[13px] leading-[14.6px] font-bold tracking-[1.4px] whitespace-pre text-terracotta-deep uppercase">
              {post.category}
              {"  ·  "}
              <time>{post.date}</time>
            </p>
            <h2 className="mt-[17px] text-[30px] leading-[36px] font-bold text-ink-warm sm:text-[38px] sm:leading-[43px]">{post.title}</h2>
            <p className="mt-[22px] font-inter text-base leading-[27px] tracking-[-0.2px] text-stone sm:text-[17px]">{post.excerpt}</p>
            <ButtonLink href={post.href} variant="gradient" className="mt-[30px] w-[170px] px-0">
              {readNote}
            </ButtonLink>
            <p className={`${HANDWRITING} mt-[22px] border-t border-[#e2d6c3] pt-[17px] text-[22px] leading-[27.7px] font-bold whitespace-pre-wrap text-marker-navy`}>
              {post.byline}
            </p>
          </div>

          <Tape width={100} rotate={2} className="-top-2.5 left-[calc(50%-20px)] origin-top-left" />
        </article>

        <nav aria-label="Topics" className="mt-10">
          <ul className="flex flex-wrap gap-2.5">
            {topics.map((topic, index) => (
              <li key={topic.label}>
                <a
                  href={index === 0 ? "#all-notes" : `?topic=${encodeURIComponent(topic.label.toLowerCase())}`}
                  aria-current={index === 0 ? "true" : undefined}
                  className={cn(
                    "flex h-10 w-(--w) items-center justify-center rounded-full font-inter text-[13.5px] leading-[16.3px] font-bold shadow-[0_3px_8px_rgb(61_41_20/0.08)] transition-colors",
                    index === 0 ? "bg-ink text-white" : "border border-[#e2d6c3] bg-index-card text-ink hover:bg-white",
                  )}
                  style={{ "--w": `${topic.width}px` } as CSSProperties}
                >
                  {topic.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </section>
  );
}

export default FeaturedNoteSection;
