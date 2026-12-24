import localFont from "next/font/local";

/**
 * Self-hosted variable fonts (files live in /public/fonts).
 * Each font exposes a CSS variable that globals.css maps to a Tailwind
 * utility: `font-instrument`, `font-inter`, `font-caveat`, `font-typewriter`,
 * `font-jakarta`, `font-western` and `font-serif-italic`.
 */

export const instrumentSans = localFont({
  src: "../public/fonts/instrument-sans/InstrumentSans-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-instrument-sans-face",
});

export const inter = localFont({
  src: "../public/fonts/inter/Inter-Variable.woff2",
  weight: "100 900", // the variable file covers the full range (visitor passes use 800)
  style: "normal",
  display: "swap",
  variable: "--font-inter-face",
});

/** Handwriting, used for whiteboard and marker text. */
export const caveat = localFont({
  src: "../public/fonts/caveat/Caveat-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  variable: "--font-caveat-face",
});

/** Typewriter, used for typed paperwork (the filing room's case files). */
export const courierPrime = localFont({
  src: [
    { path: "../public/fonts/courier-prime/CourierPrime-400.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/courier-prime/CourierPrime-700.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
  variable: "--font-courier-prime-face",
});

/** Plus Jakarta Sans (latin), used for form labels (the meeting request). */
export const plusJakartaSans = localFont({
  src: "../public/fonts/plus-jakarta-sans/PlusJakartaSans-Variable.woff2",
  weight: "200 800",
  style: "normal",
  display: "swap",
  variable: "--font-plus-jakarta-sans-face",
});

/** Rye, a Western display face, used for the footer's wooden signs. */
export const rye = localFont({
  src: "../public/fonts/rye/Rye-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-rye-face",
});

/** Instrument Serif italic (latin), for the visitor register's script lines ("Again And Again.", "Visitor"). */
export const instrumentSerif = localFont({
  src: "../public/fonts/instrument-serif/InstrumentSerif-Italic.woff2",
  weight: "400",
  style: "italic",
  display: "swap",
  variable: "--font-instrument-serif-face",
});

/** Instrument Serif roman (latin), for the menu's serif lines ("Seven desks, one roof.", the letter pad's intro). */
export const instrumentSerifRoman = localFont({
  src: "../public/fonts/instrument-serif/InstrumentSerif-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-instrument-serif-roman-face",
});

/** UnifrakturCook bold (latin), the blackletter of the menu's masthead ("The CTM Times"). */
export const unifrakturCook = localFont({
  src: "../public/fonts/unifraktur-cook/UnifrakturCook-700.woff2",
  weight: "700",
  style: "normal",
  display: "swap",
  variable: "--font-unifraktur-face",
});

/** Tiro Devanagari Hindi (Devanagari + Latin subset), for the Hindi quotes on the About page. */
export const tiroDevanagariHindi = localFont({
  src: "../public/fonts/tiro-devanagari-hindi/TiroDevanagariHindi-Regular.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-tiro-devanagari-face",
});

/** Class string that registers every font variable on <html> (staff pages: dashboard, login, signup). */
export const fontVariables = `${instrumentSans.variable} ${inter.variable} ${caveat.variable} ${courierPrime.variable} ${plusJakartaSans.variable} ${rye.variable} ${instrumentSerif.variable} ${instrumentSerifRoman.variable} ${unifrakturCook.variable} ${tiroDevanagariHindi.variable}`;

/*
 * The public website uses two families throughout: Instrument Sans (headings)
 * and Inter (text). The other faces' variables are pointed at those two here,
 * so `font-typewriter`, `font-caveat`, `font-serif-*`… stay in the markup but
 * no longer bring in a font of their own. `size-adjust` keeps each about as wide
 * as the face it stands in for, so nothing outgrows its paper.
 * To bring a face back, use its own variable in `websiteFontVariables`.
 */
const typedText = localFont({
  src: "../public/fonts/inter/Inter-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "92%" }],
  variable: "--font-courier-prime-face",
});

const noteText = localFont({
  src: "../public/fonts/inter/Inter-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "78%" }],
  variable: "--font-caveat-face",
});

const displayText = localFont({
  src: "../public/fonts/instrument-sans/InstrumentSans-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "84%" }],
  variable: "--font-instrument-serif-face",
});

const displayTextRoman = localFont({
  src: "../public/fonts/instrument-sans/InstrumentSans-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "84%" }],
  variable: "--font-instrument-serif-roman-face",
});

const signText = localFont({
  src: "../public/fonts/instrument-sans/InstrumentSans-Variable.woff2",
  weight: "400 700",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "90%" }],
  variable: "--font-rye-face",
});

const labelText = localFont({
  src: "../public/fonts/inter/Inter-Variable.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  preload: false, // the same file as above, already preloaded
  declarations: [{ prop: "size-adjust", value: "100%" }],
  variable: "--font-plus-jakarta-sans-face",
});

/** The website's font variables on <html>: the two families, and Tiro Devanagari for the Hindi quotes (neither has Hindi letters). */
export const websiteFontVariables = `${instrumentSans.variable} ${inter.variable} ${typedText.variable} ${noteText.variable} ${displayText.variable} ${displayTextRoman.variable} ${signText.variable} ${labelText.variable} ${tiroDevanagariHindi.variable}`;
