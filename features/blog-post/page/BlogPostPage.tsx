import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import Container from "@/components/ui/Container";
import { PaperWall, Pin, Tape } from "@/features/about/components/Paper";
import { titleCase } from "@/features/about/components/SectionIntro";
import { BLOG_BODY, BLOG_H1 } from "@/features/blog/constants/blog.type";
import PaperGrain from "@/features/web-design/components/PaperGrain";
import { cn } from "@/lib/utils/cn";
import { EnquiryCard } from "../components/EnquiryCard";
import { IconArrow, IconCalendar, IconClock, IconEye } from "../components/Icons";
import { MobileBar } from "../components/MobileBar";
import { PostReveal } from "../components/PostReveal";
import { PostSchema } from "../components/PostSchema";
import { ReadingProgress } from "../components/ReadingProgress";
import { ShareButtons } from "../components/Share";
import { CallCard, FollowCard } from "../components/Sidebar.Cards";
import { Toc } from "../components/Toc";
import { formatPostDate, readMinutes, siteOrigin, withHeadingIds, withTitles } from "../lib/content";
import { getPost, getRelated } from "../lib/posts";
import type { PostCard } from "../types";

const compact = new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 });

/**
 * Styles for the editor's HTML: the story typeset like a well-kept office
 * notebook (warm ink, red-ruled h2s, quotes on a yellow slip, taped pictures).
 */
const PROSE = cn(
  "font-inter text-[17px] leading-[30px] text-[#3a332c] sm:text-[18px] sm:leading-[32px]",
  "[&>*+*]:mt-6",
  "[&_h2]:relative [&_h2]:mt-12 [&_h2]:scroll-mt-28 [&_h2]:pb-3 [&_h2]:font-instrument [&_h2]:text-[27px] [&_h2]:leading-[33px] [&_h2]:font-bold [&_h2]:tracking-[-0.6px] [&_h2]:text-ink-warm sm:[&_h2]:text-[32px] sm:[&_h2]:leading-[38px]",
  "[&_h2]:after:absolute [&_h2]:after:bottom-0 [&_h2]:after:left-0 [&_h2]:after:h-[3px] [&_h2]:after:w-16 [&_h2]:after:origin-left [&_h2]:after:scale-x-(--rule,1) [&_h2]:after:rounded-full [&_h2]:after:bg-brand-red",
  "[&_h3]:mt-9 [&_h3]:scroll-mt-28 [&_h3]:font-instrument [&_h3]:text-[21px] [&_h3]:leading-7 [&_h3]:font-bold [&_h3]:text-ink-warm sm:[&_h3]:text-[23px]",
  "[&_h4]:mt-7 [&_h4]:font-instrument [&_h4]:text-[19px] [&_h4]:font-bold [&_h4]:text-ink-warm",
  "[&_a]:font-semibold [&_a]:text-terracotta-deep [&_a]:underline [&_a]:decoration-[#e7b9a5] [&_a]:decoration-2 [&_a]:underline-offset-4 [&_a]:transition-colors hover:[&_a]:text-brand-red hover:[&_a]:decoration-brand-red",
  "[&_strong]:font-semibold [&_strong]:text-ink-warm",
  "[&_ul]:list-none [&_ul]:space-y-2.5 [&_ul]:pl-1 [&_ul>li]:relative [&_ul>li]:pl-7 [&_ul>li]:before:absolute [&_ul>li]:before:top-[13px] [&_ul>li]:before:left-1 [&_ul>li]:before:size-2 [&_ul>li]:before:rotate-45 [&_ul>li]:before:bg-brand-red sm:[&_ul>li]:before:top-[14px]",
  "[&_ol]:list-none [&_ol]:space-y-3 [&_ol]:[counter-reset:step] [&_ol>li]:relative [&_ol>li]:pl-11 [&_ol>li]:[counter-increment:step] [&_ol>li]:before:absolute [&_ol>li]:before:top-[3px] [&_ol>li]:before:left-0 [&_ol>li]:before:flex [&_ol>li]:before:size-7 [&_ol>li]:before:items-center [&_ol>li]:before:justify-center [&_ol>li]:before:rounded-[4px] [&_ol>li]:before:bg-marker-navy [&_ol>li]:before:font-typewriter [&_ol>li]:before:text-[12px] [&_ol>li]:before:leading-none [&_ol>li]:before:font-bold [&_ol>li]:before:text-white [&_ol>li]:before:content-[counter(step,decimal-leading-zero)]",
  "[&_blockquote]:relative [&_blockquote]:my-10 [&_blockquote]:-rotate-[0.6deg] [&_blockquote]:rounded-[4px] [&_blockquote]:bg-[#fdf0b8] [&_blockquote]:px-7 [&_blockquote]:pt-7 [&_blockquote]:pb-6 [&_blockquote]:font-instrument [&_blockquote]:text-[23px] [&_blockquote]:leading-[31px] [&_blockquote]:font-bold [&_blockquote]:text-marker-navy [&_blockquote]:shadow-[0_10px_20px_rgb(61_41_20/0.14)] sm:[&_blockquote]:px-9 sm:[&_blockquote]:text-[26px] sm:[&_blockquote]:leading-[34px]",
  "[&_blockquote]:before:absolute [&_blockquote]:before:-top-2.5 [&_blockquote]:before:left-1/2 [&_blockquote]:before:h-5 [&_blockquote]:before:w-20 [&_blockquote]:before:-translate-x-1/2 [&_blockquote]:before:rotate-2 [&_blockquote]:before:bg-[#efe3c4]/85 [&_blockquote]:before:shadow-[0_1px_2px_rgb(0_0_0/0.08)] [&_blockquote_p]:m-0",
  "[&_img]:my-8 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-[6px] [&_img]:border-[8px] [&_img]:border-white [&_img]:shadow-[0_12px_26px_rgb(61_41_20/0.18)]",
  "[&_figure]:my-9 [&_figcaption]:mt-2 [&_figcaption]:text-center [&_figcaption]:font-typewriter [&_figcaption]:text-[12.5px] [&_figcaption]:tracking-[0.4px] [&_figcaption]:text-stone",
  "[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t-2 [&_hr]:border-dashed [&_hr]:border-[#dccdb4]",
  "[&_code]:rounded-[3px] [&_code]:bg-[#f1e7d6] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-typewriter [&_code]:text-[0.9em] [&_pre]:overflow-x-auto [&_pre]:rounded-[8px] [&_pre]:bg-ink-warm [&_pre]:p-5 [&_pre]:text-[14px] [&_pre]:text-[#f6efe4] [&_pre_code]:bg-transparent [&_pre_code]:p-0",
  "[&_table]:block [&_table]:w-full [&_table]:overflow-x-auto [&_table]:border-collapse [&_table]:text-[15px] [&_th]:border-b-2 [&_th]:border-ink-warm [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-typewriter [&_th]:text-[12px] [&_th]:tracking-[1px] [&_th]:uppercase [&_td]:border-b [&_td]:border-dashed [&_td]:border-[#dccdb4] [&_td]:px-3 [&_td]:py-2.5",
  "[&_iframe]:my-8 [&_iframe]:aspect-video [&_iframe]:h-auto [&_iframe]:w-full [&_iframe]:rounded-[8px]",
);

/**
 * The single blog post at /<slug> (Blog schema: title, image, content, meta,
 * tags, category, views, shares, dates), in the site's office paper style.
 *
 * Hero: breadcrumb, category tag, title, summary and a meta strip beside the
 * taped cover photo. Below: share rail (desktop) · the story on a sheet of
 * paper with "On this page" · a sticky sidebar holding the enquiry clipboard,
 * the call card and the social profiles. Then tags, share strip, an agency
 * note and "Keep reading". Phones get a bottom bar (call, WhatsApp, enquire).
 */
export async function BlogPostPage({ slug }: { slug: string }) {
  const post = await getPost(slug);
  if (!post) notFound();

  const related = await getRelated(post);
  const { html, toc } = withHeadingIds(withTitles(post.content, post.title));
  const minutes = readMinutes(post.content);
  const url = `${siteOrigin()}/${post.slug}`;
  const crumbs = [
    { label: "Home", href: "/" },
    { label: "Blog", href: "/blog" },
    ...(post.category ? [{ label: post.category.name, href: "/blog#all-notes" }] : []),
  ];

  return (
    <PostReveal>
      <PostSchema post={post} url={url} />
      <ReadingProgress targetId="story" />

      {/* ---------------- hero ---------------- */}
      <section id="post-hero" className="relative overflow-hidden bg-paper-wall">
        <PaperWall tint="peach" />
        <Container className="relative grid gap-12 pt-[118px] pb-16 sm:pt-[132px] lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-center lg:gap-10 lg:pt-[150px] lg:pb-24 xl:grid-cols-[minmax(0,1fr)_540px] xl:gap-14">
          <div className="min-w-0">
            <nav aria-label="Breadcrumb" data-hero-in>
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 font-typewriter text-[11.5px] font-bold tracking-[1.2px] text-terracotta-deep uppercase">
                {crumbs.map((c, i) => (
                  <Fragment key={c.label}>
                    {i > 0 && <li aria-hidden="true">/</li>}
                    <li>
                      <Link href={c.href} title={c.label} className="hover:underline">
                        {c.label}
                      </Link>
                    </li>
                  </Fragment>
                ))}
              </ol>
            </nav>

            <div data-hero-in className="mt-6 flex flex-wrap items-center gap-3">
              {post.category && <span className="inline-flex -rotate-2 items-center gap-2 rounded-[4px] bg-marker-navy px-3 py-1.5 font-typewriter text-[11px] font-bold tracking-[1.4px] text-white uppercase shadow-[0_3px_6px_rgb(0_0_0/0.15)]">{post.category.name}</span>}
              {post.isTrending && <span className="inline-flex rotate-1 items-center rounded-[4px] bg-[#fdf0b8] px-3 py-1.5 font-typewriter text-[11px] font-bold tracking-[1.4px] text-ink-warm uppercase shadow-[0_3px_6px_rgb(0_0_0/0.1)]">★ Trending</span>}
            </div>

            <h1 data-hero-title className={`mt-5 ${BLOG_H1} [overflow-wrap:anywhere] text-ink`}>
              {titleCase(post.title)}
            </h1>
            {post.metaDescription && (
              <p data-hero-in className={`mt-5 max-w-[640px] font-inter ${BLOG_BODY} text-stone`}>
                {post.metaDescription}
              </p>
            )}

            <ul data-hero-in className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-y-2 border-dashed border-[#dcc9ad] py-3.5 font-typewriter text-[12.5px] font-bold tracking-[0.6px] text-ink-warm/80">
              <li className="flex items-center gap-2.5">
                <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-brand-red font-instrument text-[12px] font-bold text-white">
                  CTM
                </span>
                <span>CTM editorial desk</span>
              </li>
              <li className="flex items-center gap-1.5">
                <IconCalendar className="size-4 text-terracotta-deep" />
                <time dateTime={post.createdAt}>{formatPostDate(post.createdAt)}</time>
              </li>
              <li className="flex items-center gap-1.5">
                <IconClock className="size-4 text-terracotta-deep" />
                {minutes} min read
              </li>
              {post.totalViews > 0 && (
                <li className="flex items-center gap-1.5">
                  <IconEye className="size-4 text-terracotta-deep" />
                  {compact.format(post.totalViews)} reads
                </li>
              )}
            </ul>
          </div>

          {/* the cover, pinned up like a photo print */}
          <div className="relative mx-auto w-full max-w-[560px] lg:mx-0">
            <div aria-hidden="true" className="absolute inset-0 translate-x-3.5 translate-y-4 rotate-2 rounded-[10px] bg-[#e2cfb2]" />
            <figure data-hero-cover className="relative rotate-[-1.5deg] rounded-[10px] bg-white p-3 pb-12 shadow-[0_18px_40px_rgb(61_41_20/0.22)] sm:p-3.5 sm:pb-14">
              {/* eslint-disable-next-line @next/next/no-img-element -- covers may be uploads or any https URL */}
              <img src={post.image} alt={post.title} title={post.title} width={1200} height={600} fetchPriority="high" className="aspect-[2/1] w-full rounded-[4px] bg-white object-contain" />
              <figcaption className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between font-typewriter text-[11px] font-bold tracking-[1.2px] text-stone uppercase sm:bottom-4.5">
                <span>Fig. 01 · {post.category?.name ?? "Agency notes"}</span>
                <span className="font-serif-italic text-[17px] tracking-normal text-terracotta-deep normal-case">CTM</span>
              </figcaption>
              <Tape width={96} rotate={-3} className="-top-3 left-[calc(50%-48px)]" />
            </figure>
          </div>
        </Container>
      </section>

      {/* ---------------- the story, with share rail and sticky sidebar ---------------- */}
      <section className="relative bg-paper-wall">
        <PaperWall tint="cream" />
        <Container className="relative grid gap-12 pt-12 pb-20 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8 lg:pb-28 xl:grid-cols-[52px_minmax(0,1fr)_340px] xl:gap-10 min-[1360px]:grid-cols-[52px_minmax(0,1fr)_360px] min-[1360px]:gap-14">
          {/* share rail (desktop) */}
          <aside aria-label="Share this post" className="relative z-30 hidden xl:block">
            <div className="sticky top-28 flex flex-col items-center gap-4">
              <p className="font-typewriter text-[10px] font-bold tracking-[1.6px] text-stone uppercase [writing-mode:vertical-rl] rotate-180">Share</p>
              <ShareButtons url={url} title={post.title} slug={post.slug} variant="rail" />
            </div>
          </aside>

          <div className="min-w-0">
            <article id="story" className="relative rounded-[14px] bg-index-card px-5 pt-8 pb-10 shadow-[0_16px_40px_rgb(61_41_20/0.12)] sm:px-10 sm:pt-12 sm:pb-14 lg:px-10 xl:px-12 min-[1360px]:px-14">
              <PaperGrain className="rounded-[14px] opacity-25" />
              {/* the notebook's red margin line */}
              <span aria-hidden="true" className="pointer-events-none absolute top-0 bottom-0 left-3 w-px bg-[#f0b8ad] sm:left-6 lg:left-8" />
              <Pin color="red" className="-top-[7px] left-[calc(50%-7px)]" />

              <div className="relative">
                {toc.length > 1 && (
                  <div className="mb-10">
                    <Toc items={toc} />
                  </div>
                )}
                <div data-story className={PROSE} dangerouslySetInnerHTML={{ __html: html }} />

                {post.tags.length > 0 && (
                  <div className="mt-14 border-t-2 border-dashed border-[#e3d6c1] pt-7">
                    <p className="font-typewriter text-[11px] font-bold tracking-[1.5px] text-stone uppercase">Filed under</p>
                    <ul className="mt-3.5 flex flex-wrap gap-2.5">
                      {post.tags.map((tag, i) => (
                        <li
                          key={tag}
                          className={cn(
                            "rounded-[4px] px-3.5 py-1.5 font-inter text-[13.5px] font-semibold text-ink-warm shadow-[0_2px_5px_rgb(61_41_20/0.12)] transition-[rotate,translate] duration-300 hover:-translate-y-0.5 hover:rotate-0",
                            ["-rotate-2 bg-[#fdf0b8]", "rotate-1 bg-[#f6d9cf]", "-rotate-1 bg-[#dbe7d4]", "rotate-2 bg-[#d9e3f0]"][i % 4],
                          )}
                        >
                          # {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-10 flex flex-col gap-5 rounded-[10px] bg-[#f6ecdb] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                  <div>
                    <p className="text-[20px] leading-6 font-bold text-ink-warm">Found this useful?</p>
                    <p className="mt-1 font-inter text-[14.5px] text-stone">Pass the note on to someone planning a campaign.</p>
                  </div>
                  <ShareButtons url={url} title={post.title} slug={post.slug} variant="row" />
                </div>
              </div>
            </article>

            {/* who wrote it */}
            <div className="relative mt-8 flex gap-4 rounded-[12px] bg-notepaper p-5 shadow-[0_10px_24px_rgb(61_41_20/0.1)] sm:gap-5 sm:p-6">
              <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-[10px] bg-marker-navy font-instrument text-[17px] font-bold text-white shadow-[0_4px_8px_rgb(0_0_0/0.15)]">
                CTM
              </span>
              <div>
                <p className="font-typewriter text-[10.5px] font-bold tracking-[1.4px] text-stone uppercase">Written at</p>
                <p className="mt-0.5 text-[19px] leading-6 font-bold text-ink-warm">Creative Thinks Media, Noida</p>
                <p className="mt-2 font-inter text-[14.5px] leading-[23px] text-stone">
                  Seven floors of print, radio, production, web, artist management, digital and creative work. We write about what we learn on the job.{" "}
                  <Link href="/services" title="Visit our floors" className="font-semibold text-terracotta-deep underline decoration-2 underline-offset-4 hover:text-brand-red">
                    Visit our floors
                  </Link>
                </p>
              </div>
            </div>

            {/* the form, for phones and tablets (the desktop one sits in the sidebar) */}
            <div id="enquiry" className="mt-12 scroll-mt-24 lg:hidden">
              <EnquiryCard source={post.title} />
              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <CallCard />
                <FollowCard />
              </div>
            </div>
          </div>

          {/* sticky sidebar (desktop) */}
          <aside aria-label="Enquire and connect" className="hidden lg:block">
            <div className="sticky top-24 space-y-7 pb-2">
              <EnquiryCard source={post.title} compact />
              <CallCard />
              <FollowCard />
            </div>
          </aside>
        </Container>
      </section>

      {/* ---------------- keep reading ---------------- */}
      {related.length > 0 && (
        <section aria-labelledby="keep-reading" className="relative overflow-hidden bg-paper-wall">
          <PaperWall tint="sage" />
          <Container className="relative pt-16 pb-24 sm:pt-20 lg:pb-28">
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="font-typewriter text-[12px] font-bold tracking-[1.5px] text-terracotta-deep uppercase">From the same desk</p>
                <h2 id="keep-reading" className="mt-2 text-[32px] leading-[normal] font-semibold tracking-[-0.8px] text-ink sm:text-[40px] lg:text-[48px]">
                  Keep <span className="text-brand-red">Reading</span>.
                </h2>
              </div>
              <Link href="/blog" title="All notes" className="group/all inline-flex items-center gap-2 border-b-2 border-terracotta-deep pb-1 font-inter text-[15px] font-bold text-terracotta-deep hover:text-brand-red">
                All notes
                <IconArrow className="size-4 transition-transform duration-300 group-hover/all:translate-x-1" />
              </Link>
            </div>
            <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((card, i) => (
                <RelatedCard key={card.slug} card={card} index={i} />
              ))}
            </ul>
          </Container>
        </section>
      )}

      <MobileBar heroId="post-hero" formId="enquiry" />
    </PostReveal>
  );
}

function RelatedCard({ card, index }: { card: PostCard; index: number }) {
  return (
    <li data-related-card className={cn("group/card relative", index === 2 && "sm:max-lg:hidden")}>
      <Link
        href={card.href} title={card.title}
        className="relative block h-full overflow-hidden rounded-[10px] bg-index-card shadow-[0_12px_28px_rgb(61_41_20/0.14)] outline-none transition-[translate,rotate,box-shadow] duration-400 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-2 hover:rotate-0 hover:shadow-[0_22px_40px_rgb(61_41_20/0.2)] focus-visible:ring-2 focus-visible:ring-brand-red"
      >
        <div className="relative overflow-hidden p-2.5 pb-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- covers may be uploads or any https URL */}
          <img src={card.image} alt={card.title} title={card.title} aria-hidden="true" loading="lazy" className="aspect-[2/1] w-full rounded-[5px] object-contain" />
        </div>
        <div className="px-5 pt-4 pb-6">
          <p className="flex items-center gap-2 font-typewriter text-[11px] font-bold tracking-[1.2px] text-terracotta-deep uppercase">
            {card.category?.name ?? "Agency notes"}
            <span className="text-stone/60">·</span>
            <span className="text-stone">{card.readTime} min</span>
          </p>
          <h3 className="mt-2 text-[20px] leading-[26px] font-bold tracking-[-0.3px] text-ink-warm">{card.title}</h3>
          <p className="mt-2 line-clamp-2 font-inter text-[14.5px] leading-[22px] text-stone">{card.metaDescription}</p>
          <span className="mt-4 inline-flex items-center gap-1.5 font-inter text-[14px] font-bold text-ink-warm">
            Read the note
            <IconArrow className="size-4 text-brand-red transition-transform duration-300 group-hover/card:translate-x-1" />
          </span>
        </div>
      </Link>
      <Tape width={62} rotate={index % 2 ? 3 : -3} className="-top-2.5 left-[calc(50%-31px)] z-10" />
    </li>
  );
}
