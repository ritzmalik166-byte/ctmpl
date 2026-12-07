/**
 * The About page keeps its desktop layout (the Figma 1440 frame's 1237 px
 * column) from lg up. From xl the column is 1:1; between lg and xl it keeps
 * those 1237 px and is zoomed down to the screen's column (the viewport less
 * its 2 rem gutters), so every width, gap, font and height shrinks together.
 * Add it to each section's <Container>.
 */
export const DESKTOP_FIT = "lg:max-xl:w-[1237px] lg:max-xl:[zoom:tan(atan2(100vw_-_4rem,1237px))]";
