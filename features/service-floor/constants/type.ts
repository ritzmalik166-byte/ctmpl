/**
 * The service floor pages' type scale, as on the home page: on desktop (lg+)
 * the hero H1 is 52px, section H2s 48px and the paragraphs that support a
 * heading 19px; below lg they shrink fluidly with the screen (home's
 * ClientWall / CompanyWeKeep sizes), so phones and tablets read the same on every floor.
 */

/** The hero's H1: 36px on phones → 52px from lg. */
export const FLOOR_H1_TYPE = "text-[clamp(2.25rem,1.6rem+2.6vw,3.25rem)] leading-[1.15] font-semibold tracking-[-1px] lg:text-[52px] lg:leading-[normal]";

/** A section's H2 (pass to SectionHeading's `type`): 32px on phones → 48px from lg. */
export const FLOOR_H2_TYPE = "text-[clamp(2rem,1.45rem+2.35vw,3rem)] leading-[1.18] font-bold tracking-[-0.5px] lg:text-[48px] lg:leading-[normal]";

/** A heading's supporting paragraph (pass to BodyText's `type`): 17px on phones, 18px on tablets, 19px from lg. */
export const FLOOR_LEAD_TYPE = "text-[17px] leading-[28px] md:text-lg md:leading-[29px] lg:text-[19px] lg:leading-[30px]";

/** MeetingRoomSection's `type` on the floor pages. */
export const FLOOR_MEETING_TYPE = { heading: FLOOR_H2_TYPE, body: FLOOR_LEAD_TYPE };

/** Tablet only (md → lg, 2 columns): a card left alone on the last row spans the full row. */
export const TABLET_LONE_CARD = "md:max-lg:odd:last:col-span-2";
