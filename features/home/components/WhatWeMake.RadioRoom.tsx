import Image, { type StaticImageData } from "next/image";

/**
 * Floor 5's RJ studio round the host (drawn in the 880 × 1180 background, the
 * floor line at y 990): a studio clock and a framed gold record on the wall, a
 * few acoustic panels, and the broadcast desk: a mixing console with faders,
 * knobs and LED level meters, a boom-arm mic with a pop filter, a monitor with
 * the live waveform and the playlist, and a pair of studio speakers.
 * The moving bits are `data-part`s for useRadioStudio: "vu" (meter bars),
 * "clock-sec" (the seconds hand), "wave" (the scrolling waveform), "live" (the
 * LIVE dot), "panel" (the acoustic panels, which sway).
 */

const C = {
  ink: "#1e1a1d", desk: "#3b2f2a", deskTop: "#6b4e3a", deskEdge: "#8a6a50", metal: "#9aa1a8", metalDark: "#5d636a",
  console: "#2a2729", screen: "#141a22", cream: "#fbf5e8", terra: "#c8714f", red: "#d9493a", mustard: "#e8b44c",
  sage: "#8fb59a", green: "#5fbf7a", amber: "#f2b441", gold: "#d9a640",
};

/** Acoustic panels kept on the wall: [image, left %, top %] (each 150 × 140 of the background). */
export type RadioPanel = { src: StaticImageData; left: string; top: string };

function Clock() {
  // a studio clock: white face, a ring of minute dots, hands at 10:10, a red seconds hand that ticks
  const cx = 130, cy = 318, r = 64;
  return (
    <g>
      <circle cx={cx} cy={cy + 4} r={r + 6} fill="#000" opacity="0.25" />
      <circle cx={cx} cy={cy} r={r + 6} fill={C.metalDark} />
      <circle cx={cx} cy={cy} r={r} fill={C.cream} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * Math.PI * 2;
        const big = i % 5 === 0;
        return <circle key={i} cx={cx + Math.sin(a) * (r - 8)} cy={cy - Math.cos(a) * (r - 8)} r={big ? 2.6 : 1.1} fill={big ? C.ink : C.metalDark} />;
      })}
      <path d={`M${cx} ${cy} L${cx - 24} ${cy - 16}`} stroke={C.ink} strokeWidth="5" strokeLinecap="round" />
      <path d={`M${cx} ${cy} L${cx + 30} ${cy - 30}`} stroke={C.ink} strokeWidth="3.6" strokeLinecap="round" />
      <path data-part="clock-sec" d={`M${cx} ${cy + 10} L${cx} ${cy - r + 12}`} stroke={C.red} strokeWidth="2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="4.4" fill={C.red} />
      <text x={cx} y={cy + 30} textAnchor="middle" fontSize="11" fontWeight="800" fill={C.metalDark} className="font-inter" letterSpacing="1.5">STUDIO</text>
    </g>
  );
}

function GoldRecord() {
  // a framed gold record with its plaque
  const x = 680, y = 246, w = 156, h = 150;
  return (
    <g>
      <rect x={x + 4} y={y + 6} width={w} height={h} fill="#000" opacity="0.3" />
      <rect x={x} y={y} width={w} height={h} fill="#2b2326" stroke={C.gold} strokeWidth="5" />
      <circle cx={x + 62} cy={y + 72} r="48" fill={C.gold} />
      {[40, 32, 24].map((r) => (
        <circle key={r} cx={x + 62} cy={y + 72} r={r} fill="none" stroke="#b8862c" strokeWidth="1.4" />
      ))}
      <circle cx={x + 62} cy={y + 72} r="15" fill={C.terra} />
      <circle cx={x + 62} cy={y + 72} r="3" fill="#2b2326" />
      <path d={`M${x + 34} ${y + 38} a40 40 0 0 1 30 -14`} stroke="#fff3c4" strokeWidth="4" strokeLinecap="round" opacity="0.6" fill="none" />
      <rect x={x + 120} y={y + 40} width="26" height="64" rx="2" fill={C.cream} />
      <rect x={x + 124} y={y + 48} width="18" height="4" rx="2" fill={C.gold} />
      {[58, 66, 74, 82, 90].map((yy) => (
        <rect key={yy} x={x + 124} y={y + yy} width="18" height="2.4" rx="1.2" fill={C.metalDark} opacity="0.5" />
      ))}
    </g>
  );
}

function Speaker({ x }: { x: number }) {
  return (
    <g>
      <rect x={x} y="640" width="78" height="122" rx="6" fill="#141114" />
      <circle cx={x + 39} cy="672" r="16" fill="#2c272b" />
      <circle cx={x + 39} cy="672" r="7" fill="#46404a" />
      <circle cx={x + 39} cy="726" r="28" fill="#2c272b" />
      <circle cx={x + 39} cy="726" r="20" fill="#1c181b" />
      <circle cx={x + 39} cy="726" r="9" fill="#46404a" />
      <circle cx={x + 66} cy="652" r="2.4" fill={C.green} />
    </g>
  );
}

function Console() {
  // the mixing console on the desk's left: a meter bridge with LED bars, then faders and knobs
  const x = 130, y = 676, w = 250, h = 86;
  const meters = Array.from({ length: 8 }, (_, i) => x + 22 + i * 13);
  return (
    <g>
      {/* meter bridge */}
      <rect x={x + 10} y={y - 60} width="128" height="58" rx="4" fill={C.console} />
      <rect x={x + 16} y={y - 54} width="116" height="46" rx="2" fill="#0d0c0d" />
      {meters.map((mx, i) => (
        <g key={mx}>
          <rect x={mx} y={y - 50} width="8" height="38" fill="#2a2a2a" />
          <rect data-part="vu" x={mx} y={y - 50} width="8" height="38" fill="url(#rr-vu)" />
          {i === 3 && <rect x={mx + 10} y={y - 50} width="1" height="38" fill="#444" />}
        </g>
      ))}
      <rect x={x + 144} y={y - 44} width="90" height="34" rx="3" fill={C.console} />
      <text x={x + 189} y={y - 22} textAnchor="middle" fontSize="13" fontWeight="800" fill={C.red} className="font-inter" letterSpacing="2">ON AIR</text>
      {/* the deck */}
      <path d={`M${x} ${y + h} L${x + 14} ${y} H${x + w - 14} L${x + w} ${y + h} Z`} fill={C.console} />
      {Array.from({ length: 8 }, (_, i) => {
        const fx = x + 30 + i * 25;
        return (
          <g key={i}>
            <circle cx={fx} cy={y + 14} r="5" fill={[C.red, C.amber, C.sage, C.cream][i % 4]} />
            <circle cx={fx} cy={y + 30} r="4.4" fill="#5b5659" />
            <rect x={fx - 1.2} y={y + 42} width="2.4" height="36" rx="1.2" fill="#0d0c0d" />
            <rect x={fx - 6} y={y + 50 + ((i * 7) % 20)} width="12" height="7" rx="1.4" fill={C.metal} />
          </g>
        );
      })}
    </g>
  );
}

function BoomMic() {
  // a boom arm clamped to the desk's back edge, the broadcast mic with its pop filter
  return (
    <g>
      <rect x="92" y="745" width="16" height="22" rx="2" fill={C.metalDark} />
      <path d="M100 748 L150 600 L232 560" fill="none" stroke={C.metal} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M104 742 L154 604" stroke={C.metalDark} strokeWidth="2" />
      <circle cx="150" cy="600" r="7" fill={C.metalDark} />
      <g transform="rotate(-18 250 560)">
        <rect x="236" y="528" width="34" height="70" rx="17" fill="#232023" />
        {[540, 550, 560, 570].map((yy) => (
          <rect key={yy} x="240" y={yy} width="26" height="2" rx="1" fill="#4a454a" />
        ))}
        <rect x="236" y="586" width="34" height="8" fill={C.terra} />
      </g>
      <circle cx="300" cy="545" r="30" fill="#141114" opacity="0.55" stroke={C.metalDark} strokeWidth="3" />
      <path d="M272 540 L250 548" stroke={C.metalDark} strokeWidth="3" />
    </g>
  );
}

function Monitor() {
  // the playout screen: LIVE, the waveform scrolling, the playlist
  const x = 548, y = 568, w = 236, h = 150;
  const wave = Array.from({ length: 120 }, (_, i) => {
    const amp = 6 + Math.abs(Math.sin(i * 0.37) * 14 + Math.sin(i * 1.3) * 6);
    return `M${x + 12 + i * 4} ${y + 58 - amp} V${y + 58 + amp}`;
  }).join(" ");
  return (
    <g>
      <rect x={x + 108} y={y + h} width="20" height="30" fill={C.metalDark} />
      <rect x={x + 82} y={y + h + 26} width="72" height="8" rx="3" fill={C.metal} />
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx="8" fill="#0c0b0c" />
      <rect x={x} y={y} width={w} height={h} rx="3" fill={C.screen} />
      <circle data-part="live" cx={x + 16} cy={y + 16} r="5" fill={C.red} />
      <text x={x + 28} y={y + 20.5} fontSize="12" fontWeight="800" fill={C.cream} className="font-inter" letterSpacing="1.5">LIVE</text>
      <text x={x + w - 12} y={y + 20.5} textAnchor="end" fontSize="12" fontWeight="700" fill={C.amber} className="font-inter tabular-nums">00:42:18</text>
      <defs>
        <clipPath id="rr-wave-clip">
          <rect x={x + 8} y={y + 30} width={w - 16} height="58" />
        </clipPath>
      </defs>
      <g clipPath="url(#rr-wave-clip)">
        <path data-part="wave" d={wave} stroke={C.sage} strokeWidth="2.4" strokeLinecap="round" />
      </g>
      <rect x={x + 8} y={y + 57} width={w - 16} height="1.4" fill={C.amber} opacity="0.7" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x + 12} y={y + 98 + i * 16} width="8" height="8" rx="1.6" fill={i === 0 ? C.amber : "#3a4350"} />
          <rect x={x + 28} y={y + 99.5 + i * 16} width={[120, 96, 110][i]} height="5" rx="2.5" fill={i === 0 ? C.cream : "#5a6472"} />
          <rect x={x + w - 46} y={y + 99.5 + i * 16} width="34" height="5" rx="2.5" fill="#5a6472" />
        </g>
      ))}
    </g>
  );
}

export function RadioRoom({ panels }: { panels: RadioPanel[] }) {
  return (
    <>
      {/* the acoustic panels left on the wall, each hanging from the middle of its top edge */}
      {panels.map(({ src, left, top }) => (
        <div key={src.src} data-part="panel" className="absolute h-[11.864%] w-[17.045%]" style={{ left, top, transformOrigin: "50% 0%" }}>
          <Image src={src} alt="Acoustic panel in the radio advertising studio" title="Acoustic panel in the radio advertising studio" aria-hidden="true" fill sizes="64px" className="pointer-events-none" />
        </div>
      ))}

      <svg viewBox="0 0 880 1180" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <defs>
          <linearGradient id="rr-vu" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={C.green} />
            <stop offset="0.6" stopColor={C.green} />
            <stop offset="0.62" stopColor={C.amber} />
            <stop offset="0.82" stopColor={C.amber} />
            <stop offset="0.84" stopColor={C.red} />
            <stop offset="1" stopColor={C.red} />
          </linearGradient>
          <linearGradient id="rr-desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.desk} />
            <stop offset="1" stopColor="#2a211d" />
          </linearGradient>
        </defs>

        <Clock />
        <GoldRecord />

        {/* the desk: a walnut top, a dark front with a cable slot, standing on the floor */}
        <rect x="0" y="770" width="880" height="226" fill="url(#rr-desk)" />
        <rect x="0" y="760" width="880" height="16" fill={C.deskTop} />
        <rect x="0" y="760" width="880" height="3" fill={C.deskEdge} />
        <rect x="0" y="776" width="880" height="6" fill="#000" opacity="0.25" />
        {[150, 440, 730].map((x) => (
          <rect key={x} x={x - 60} y="820" width="120" height="6" rx="3" fill="#1d1715" />
        ))}

        <Speaker x={24} />
        <Speaker x={778} />
        <BoomMic />
        <Console />
        <Monitor />
      </svg>
    </>
  );
}
