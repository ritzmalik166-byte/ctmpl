/**
 * The Overview's paper-craft desk: a report with a chart, a memo, an envelope,
 * a pencil and a paper plane, cut from paper. Drawn as one small SVG
 * (no image to load); colours follow the theme.
 */
export function PaperDesk({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 440 270" aria-hidden="true" className={className}>
      <defs>
        <filter id="pd-soft" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#5b3a22" floodOpacity="0.17" />
        </filter>
        <filter id="pd-near" x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#5b3a22" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* the envelope at the back */}
      <g transform="rotate(9 335 150)" filter="url(#pd-soft)">
        <rect x="252" y="92" width="164" height="112" rx="5" fill="#f3d9bd" />
        <path d="M252 97 334 158 416 97v-1a4 4 0 0 0-4-4H256a4 4 0 0 0-4 4Z" fill="#f8e6d1" stroke="#e6c4a0" />
        <path d="M252 202 316 146M416 202l-64-56" stroke="#e6c4a0" fill="none" />
        <circle cx="334" cy="156" r="12" fill="#d4592c" />
        <path d="m329 156 4 4 7-8" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* the report: two sheets under, the chart on top, a clip */}
      <g transform="rotate(-8 170 140)" filter="url(#pd-soft)">
        <rect x="86" y="38" width="168" height="206" rx="4" fill="#dfe9f3" />
      </g>
      <g transform="rotate(-3 170 140)" filter="url(#pd-soft)">
        <rect x="88" y="34" width="168" height="206" rx="4" fill="#fdf7ec" />
      </g>
      <g transform="rotate(2 170 140)" filter="url(#pd-soft)">
        <path d="M92 32h144l24 24v178a4 4 0 0 1-4 4H92a4 4 0 0 1-4-4V36a4 4 0 0 1 4-4Z" fill="#fff" />
        <path d="M236 32v20a4 4 0 0 0 4 4h20Z" fill="#ece6dc" />
        <rect x="106" y="62" width="70" height="8" rx="4" fill="#33302e" />
        <rect x="106" y="78" width="112" height="5" rx="2.5" fill="#e4ded4" />
        <rect x="106" y="89" width="88" height="5" rx="2.5" fill="#e4ded4" />
        <path d="M106 184h136" stroke="#e4ded4" />
        <rect x="112" y="156" width="16" height="28" rx="3" fill="#bcd4ec" />
        <rect x="136" y="142" width="16" height="42" rx="3" fill="#8fb8df" />
        <rect x="160" y="150" width="16" height="34" rx="3" fill="#bcd4ec" />
        <rect x="184" y="126" width="16" height="58" rx="3" fill="#5f9bd4" />
        <rect x="208" y="112" width="16" height="72" rx="3" fill="#d4592c" />
        <path d="m118 142 26-14 24 7 24-24 26-10" fill="none" stroke="#1f8a5f" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="218" cy="101" r="4.5" fill="#1f8a5f" stroke="#fff" strokeWidth="2" />
        <rect x="106" y="198" width="98" height="5" rx="2.5" fill="#e4ded4" />
        <rect x="106" y="209" width="64" height="5" rx="2.5" fill="#e4ded4" />
        <path d="M122 52V26a7 7 0 0 1 14 0v22a4 4 0 0 1-8 0V29" fill="none" stroke="#8d96a3" strokeWidth="2.6" strokeLinecap="round" />
      </g>

      {/* the memo */}
      <g transform="rotate(7 300 78)" filter="url(#pd-near)">
        <path d="M262 36h78v62l-16 16h-62Z" fill="#ffe08a" />
        <path d="M340 98h-16v16Z" fill="#eec45c" />
        <path d="M274 56h50M274 68h42M274 80h30" stroke="#b48a24" strokeWidth="3" strokeLinecap="round" opacity="0.55" />
        <circle cx="301" cy="37" r="6" fill="#d4592c" />
        <circle cx="299" cy="35" r="2" fill="#fff" opacity="0.7" />
      </g>

      {/* the pencil */}
      <g transform="rotate(-24 300 222)" filter="url(#pd-near)">
        <path d="M232 215h112v14H232Z" fill="#f0a03c" />
        <path d="M232 215h112v5H232Z" fill="#f8bb67" />
        <path d="M344 215h10v14h-10Z" fill="#c9cfd6" />
        <path d="M354 215h7a5 5 0 0 1 5 5v4a5 5 0 0 1-5 5h-7Z" fill="#ec8d86" />
        <path d="m232 215-20 7 20 7Z" fill="#f7e2c4" />
        <path d="m219 219.500-7 2.500 7 2.500Z" fill="#33302e" />
      </g>

      {/* the paper plane and its trail */}
      <path d="M18 212c34 4 52-14 42-34s-32-4-20 14 40 2 54-22" fill="none" stroke="#d4592c" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="2 7" strokeLinecap="round" />
      <g transform="translate(20 18)" filter="url(#pd-near)">
        <path d="M0 26 66 0 44 54 28 36Z" fill="#fff" />
        <path d="M66 0 28 36l2 20 9-14Z" fill="#dbe6f1" />
        <path d="M0 26 66 0 28 36Z" fill="#f5f9fd" />
      </g>
    </svg>
  );
}
