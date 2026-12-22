/**
 * The Blog page's type, on the home page's pattern: headings grow with the screen
 * (clamp on vw) on phones and tablets, then sit at a fixed size from lg (1024px):
 * H1 52px, H2 48px. Paragraphs and section supporting text: 18px on phones,
 * 20px on tablets, 19px from lg (as the home section intros).
 * Every heading word starts with a capital (titleCase).
 */
/** ~36px on a 375px phone, ~45px on a 768px tablet, 52px from 1024px. */
export const BLOG_H1 = "text-[clamp(2.25rem,1.55rem+2.6vw,3.25rem)] leading-[normal] font-semibold tracking-[-1px] lg:text-[52px]";
/** The home H2: ~32px on a 375px phone, ~41px on a 768px tablet, 48px from 1024px. */
export const BLOG_H2 = "text-[clamp(2rem,1.45rem+2.35vw,3rem)] leading-[normal] font-bold tracking-[-0.5px] lg:text-[48px]";
/** The home section intro: 18/32 on phones, 20/36 on tablets, 19/30 from 1024px. */
export const BLOG_BODY = "text-lg leading-8 md:text-xl md:leading-9 lg:text-[19px] lg:leading-[30px]";
