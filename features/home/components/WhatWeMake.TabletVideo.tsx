import { useId } from "react";

/** The tablet's screen on floor 8, in % of the 880 × 1180 car (inside the frame, clear of her fingers). */
const SCREEN = { left: "64.721%", top: "34.232%", width: "9.609%", height: "11.69%" };

const C = {
  screen: "#1d4643", screenDeep: "#163a37", mint: "#5fc1b0", mintSoft: "#9fd8cc",
  mustard: "#f2b84b", orange: "#ef8a3c", terra: "#e0663f", cream: "#f6ead2", ink: "#16302e",
};
const HEART = "M0 3C0-.6 4.5-1 5 2.4 5.5-1 10-.6 10 3 10 6 5 9 5 9S0 6 0 3Z";

/**
 * A short looping "reel" on the strategist's tablet, made of paper shapes: a
 * post collecting likes (reach), an ad hitting its target, growth bars with
 * a rising trend and its number, and a funnel turning visitors into a lead.
 * A progress bar runs under it, the REC light blinks. Animated by
 * `tabletVideo()` in the floor's hook (the `vid-*` parts).
 */
export function TabletVideo() {
  const id = useId().replace(/:/g, "");
  const shadow = `url(#${id}-paper)`;
  return (
    <div className="pointer-events-none absolute overflow-hidden rounded-[7%/4.3%]" style={SCREEN}>
      <svg viewBox="0 0 120 196" className="size-full" aria-hidden="true">
        <defs>
          <filter id={`${id}-paper`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0.8" dy="1.4" stdDeviation="1" floodColor="#061614" floodOpacity="0.45" />
          </filter>
          <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.screen} />
            <stop offset="1" stopColor={C.screenDeep} />
          </linearGradient>
          <clipPath id={`${id}-photo`}>
            <rect x="20" y="46" width="80" height="46" rx="3" />
          </clipPath>
        </defs>
        <rect width="120" height="196" fill={`url(#${id}-bg)`} />

        {/* top bar: REC light, the campaign's title, an AD tag */}
        <circle data-part="vid-rec" cx="12" cy="12" r="3.2" fill={C.terra} />
        <rect x="19" y="9.5" width="34" height="5" rx="2.5" fill={C.cream} opacity="0.85" />
        <rect x="90" y="7" width="22" height="10" rx="5" fill={C.mustard} filter={shadow} />
        <text x="101" y="14.6" textAnchor="middle" fontSize="7.5" fontWeight="800" fill={C.ink} className="font-instrument">AD</text>

        {/* 1 · reach: a post collecting likes */}
        <g data-part="vid-scene">
          <g filter={shadow}>
            <rect x="12" y="26" width="96" height="118" rx="6" fill={C.cream} />
          </g>
          <circle cx="26" cy="38" r="6" fill={C.mustard} />
          <rect x="36" y="33.5" width="40" height="4" rx="2" fill={C.ink} opacity="0.75" />
          <rect x="36" y="40" width="26" height="3.5" rx="1.75" fill={C.ink} opacity="0.35" />
          <g clipPath={`url(#${id}-photo)`}>
            <rect x="20" y="46" width="80" height="46" fill={C.mintSoft} />
            <circle cx="80" cy="60" r="8" fill={C.mustard} />
            <path d="M20 92 L20 78 Q40 64 58 76 T100 72 L100 92Z" fill={C.terra} />
            <path d="M20 92 L20 84 Q46 76 70 86 T100 82 L100 92Z" fill={C.screen} />
          </g>
          <path d={HEART} transform="translate(21 99) scale(1.25)" fill={C.terra} />
          <rect x="38" y="101" width="58" height="6" rx="3" fill={C.ink} opacity="0.12" />
          <rect data-part="vid-likes" x="38" y="101" width="58" height="6" rx="3" fill={C.terra} />
          <rect x="21" y="117" width="74" height="4" rx="2" fill={C.ink} opacity="0.3" />
          <rect x="21" y="125" width="52" height="4" rx="2" fill={C.ink} opacity="0.2" />
          {[{ x: 82, s: 1.5 }, { x: 92, s: 1.1 }, { x: 74, s: 1 }].map(({ x, s }, i) => (
            <path key={i} data-part="vid-heart" d={HEART} transform={`translate(${x} 128) scale(${s})`} fill={i === 1 ? C.mustard : C.terra} opacity="0" />
          ))}
        </g>

        {/* 2 · ads: the arrow lands on its target */}
        <g data-part="vid-scene" opacity="0">
          <g filter={shadow}>
            <circle data-part="vid-ring" cx="60" cy="88" r="40" fill={C.cream} />
            <circle cx="60" cy="88" r="30" fill={C.terra} />
            <circle cx="60" cy="88" r="20" fill={C.cream} />
            <circle cx="60" cy="88" r="10" fill={C.terra} />
          </g>
          <g data-part="vid-arrow">
            <line x1="60" y1="88" x2="96" y2="52" stroke={C.mustard} strokeWidth="3.4" strokeLinecap="round" />
            <path d="M96 52 l9-2 -3 6 6 -1 -5 8 -1-6 -6 3z" fill={C.mustard} />
            <circle cx="60" cy="88" r="2.6" fill={C.ink} />
          </g>
          <rect x="30" y="140" width="60" height="6" rx="3" fill={C.mint} />
        </g>

        {/* 3 · growth: bars rise, the trend climbs, the number pops */}
        <g data-part="vid-scene" opacity="0">
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} data-part="vid-bar" x={20 + i * 22} y={136 - (18 + i * 16)} width="14" height={18 + i * 16} rx="2" fill={i === 3 ? C.mustard : C.mint} filter={shadow} />
          ))}
          <path data-part="vid-trend" d="M16 128 L42 108 L60 114 L98 64" pathLength="100" fill="none" stroke={C.cream} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" strokeDashoffset="100" />
          <text data-part="vid-stat" x="60" y="44" textAnchor="middle" fontSize="20" fontWeight="800" fill={C.mustard} className="font-instrument">+240%</text>
          <rect x="16" y="140" width="88" height="2" rx="1" fill={C.cream} opacity="0.4" />
        </g>

        {/* 4 · leads: visitors drop through the funnel and become a customer */}
        <g data-part="vid-scene" opacity="0">
          <g filter={shadow}>
            <path d="M14 34 H106 L94 56 H26Z" fill={C.mustard} />
            <path d="M28 60 H92 L82 80 H38Z" fill={C.orange} />
            <path d="M40 84 H80 L72 100 H48Z" fill={C.terra} />
          </g>
          {[30, 52, 74, 96, 41, 85].map((x, i) => (
            <circle key={i} data-part="vid-dot" cx={x} cy="24" r="3" fill={i % 2 ? C.cream : C.mintSoft} opacity="0" />
          ))}
          <g data-part="vid-lead" filter={shadow}>
            <circle cx="60" cy="124" r="17" fill={C.mint} />
            <circle cx="60" cy="118" r="5.5" fill={C.cream} />
            <path d="M50 134 a10 9 0 0 1 20 0Z" fill={C.cream} />
          </g>
        </g>

        {/* the player: play button, caption, progress */}
        <path d="M12 170 l8 5 -8 5z" fill={C.cream} />
        <rect x="26" y="171" width="54" height="4" rx="2" fill={C.cream} opacity="0.7" />
        <rect x="26" y="178" width="34" height="3" rx="1.5" fill={C.cream} opacity="0.35" />
        <rect x="10" y="187" width="100" height="3" rx="1.5" fill={C.cream} opacity="0.25" />
        <rect data-part="vid-progress" x="10" y="187" width="100" height="3" rx="1.5" fill={C.terra} />
      </svg>
    </div>
  );
}
