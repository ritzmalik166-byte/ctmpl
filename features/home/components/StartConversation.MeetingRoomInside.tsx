/**
 * The meeting room seen through the doorway (396 × 626, the doorway's own px),
 * drawn flat and warm like the rest of the site: a lit wall with a window on
 * the city, a wall screen with a CTM slide, a pendant lamp over a walnut
 * conference table (chairs round it, a laptop, notes and coffee on it), a plant
 * in the corner and a wood floor. The door opens only to a gap on its handle
 * side (the right), so the room's right side carries the most: the screen, the
 * table's end and a chair, the plant. Static; only shown as the door opens.
 */
export function MeetingRoomInside() {
  return (
    <svg aria-hidden="true" viewBox="0 0 396 626" preserveAspectRatio="none" className="absolute inset-0 size-full">
      <defs>
        <linearGradient id="mr-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d9c7ae" />
          <stop offset="1" stopColor="#c9b393" />
        </linearGradient>
        <radialGradient id="mr-light" cx="0.55" cy="0.32" r="0.6">
          <stop offset="0" stopColor="#fff1d6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff1d6" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mr-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8c6444" />
          <stop offset="1" stopColor="#6e4c33" />
        </linearGradient>
        <linearGradient id="mr-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd3e0" />
          <stop offset="1" stopColor="#e9e2cf" />
        </linearGradient>
        <linearGradient id="mr-table" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7a4f30" />
          <stop offset="1" stopColor="#603b22" />
        </linearGradient>
        <radialGradient id="mr-lamp" cx="0.5" cy="0.1" r="0.9">
          <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.42" />
          <stop offset="0.45" stopColor="#ffe2a8" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mr-depth" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* the wall, lit from the lamp, and the floor */}
      <rect width="396" height="440" fill="url(#mr-wall)" />
      <rect width="396" height="440" fill="url(#mr-light)" />
      <rect y="440" width="396" height="186" fill="url(#mr-floor)" />
      {/* the floorboards, running away from us */}
      <g stroke="#5a3d28" strokeOpacity="0.45" strokeWidth="1.2">
        {[-260, -170, -80, 10, 100, 190, 280, 370, 460, 550, 640].map((x) => (
          <line key={x} x1={198 + (x - 198) * 0.32} y1="440" x2={x} y2="626" />
        ))}
        <line x1="0" y1="482" x2="396" y2="482" strokeOpacity="0.2" />
        <line x1="0" y1="540" x2="396" y2="540" strokeOpacity="0.2" />
      </g>
      {/* the skirting */}
      <rect y="430" width="396" height="10" fill="#efe6d8" />
      <rect y="439" width="396" height="2" fill="#000" opacity="0.12" />

      {/* the window on the city */}
      <g>
        <rect x="26" y="70" width="150" height="230" rx="2" fill="#efe7da" />
        <rect x="34" y="78" width="134" height="214" fill="url(#mr-sky)" />
        <g fill="#9fb3bf" opacity="0.8">
          <rect x="40" y="206" width="22" height="86" />
          <rect x="66" y="180" width="28" height="112" />
          <rect x="98" y="222" width="18" height="70" />
          <rect x="120" y="196" width="26" height="96" />
          <rect x="150" y="230" width="18" height="62" />
        </g>
        <g fill="#fff6dc" opacity="0.7">
          {[190, 204, 218, 232, 246].map((y) => (
            <rect key={y} x="72" y={y} width="4" height="5" />
          ))}
          {[210, 226, 242].map((y) => (
            <rect key={y} x="128" y={y} width="4" height="5" />
          ))}
        </g>
        <rect x="99" y="78" width="4" height="214" fill="#efe7da" />
        <rect x="34" y="183" width="134" height="4" fill="#efe7da" />
        <rect x="20" y="298" width="162" height="8" rx="2" fill="#f4ede2" />
      </g>

      {/* the wall screen, with a CTM slide up */}
      <g>
        <rect x="214" y="96" width="164" height="104" rx="4" fill="#1f2226" />
        <rect x="220" y="102" width="152" height="92" rx="1" fill="#fbf7ee" />
        <text x="230" y="122" fontFamily="var(--font-instrument), sans-serif" fontSize="11" fontWeight="700" fill="#2b2420">Campaign review</text>
        <rect x="230" y="128" width="40" height="2" fill="#d16a42" />
        {/* a little bar chart */}
        {[
          [232, 34, "#1f57a5"],
          [248, 48, "#f28a3a"],
          [264, 26, "#f4c232"],
          [280, 56, "#17733f"],
        ].map(([x, hgt, c]) => (
          <rect key={x as number} x={x as number} y={184 - (hgt as number)} width="11" height={hgt as number} fill={c as string} />
        ))}
        {/* the CTM squares */}
        <g transform="translate(330 140)">
          <rect width="15" height="15" fill="#1f57a5" />
          <rect x="17" width="15" height="15" fill="#f28a3a" />
          <rect y="17" width="15" height="15" fill="#f4c232" />
          <rect x="17" y="17" width="15" height="15" fill="#17733f" />
        </g>
        <rect x="214" y="200" width="164" height="3" fill="#000" opacity="0.15" />
      </g>

      {/* the pendant lamp over the table, and its light */}
      <ellipse cx="200" cy="360" rx="230" ry="190" fill="url(#mr-lamp)" />
      <line x1="200" y1="0" x2="200" y2="232" stroke="#2b2420" strokeWidth="1.5" />
      <path d="M170 256 Q200 220 230 256 Z" fill="#2f3a34" />
      <ellipse cx="200" cy="256" rx="30" ry="5" fill="#ffe7b0" />

      {/* the plant in the corner */}
      <g>
        <path d="M352 440 L384 440 L380 396 L356 396 Z" fill="#efe4d2" />
        <g fill="#4f8a4f">
          <path d="M368 398 C350 360 340 330 336 300 C352 330 362 360 370 398 Z" />
          <path d="M368 398 C372 350 380 320 392 292 C388 330 380 362 372 398 Z" fill="#3f7744" />
          <path d="M368 398 C362 356 362 330 368 310 C374 334 374 360 370 398 Z" fill="#6aa063" />
        </g>
      </g>

      {/* the chairs on the far side of the table: their backs over it */}
      {[70, 140, 214, 286].map((x) => (
        <g key={x}>
          <rect x={x} y="330" width="44" height="58" rx="10" fill="#33363b" />
          <rect x={x + 4} y="334" width="36" height="8" rx="4" fill="#4a4e55" />
        </g>
      ))}

      {/* the table: walnut, seen a little from above, its near edge and legs */}
      <path d="M44 384 L352 384 L392 470 L4 470 Z" fill="url(#mr-table)" />
      <path d="M44 384 L352 384 L356 392 L40 392 Z" fill="#94643f" opacity="0.7" />
      <rect x="4" y="470" width="388" height="10" fill="#4e301b" />
      <rect x="40" y="480" width="10" height="90" fill="#3b2414" />
      <rect x="346" y="480" width="10" height="90" fill="#3b2414" />
      {/* on it: a laptop, notes, coffee */}
      <path d="M232 418 L292 418 L298 446 L226 446 Z" fill="#c9ccd1" />
      <path d="M236 378 L288 378 L292 418 L232 418 Z" fill="#2a2d31" />
      <path d="M240 382 L284 382 L287 414 L237 414 Z" fill="#3f6fb5" opacity="0.9" />
      <rect x="110" y="424" width="44" height="30" rx="2" fill="#fbf6ea" transform="rotate(-6 132 439)" />
      <g stroke="#9aa3ab" strokeWidth="1">
        <line x1="116" y1="432" x2="146" y2="429" />
        <line x1="117" y1="439" x2="148" y2="436" />
        <line x1="118" y1="446" x2="140" y2="444" />
      </g>
      {[
        [322, 436],
        [76, 440],
      ].map(([x, y]) => (
        <g key={x}>
          <ellipse cx={x} cy={y + 12} rx="11" ry="3" fill="#000" opacity="0.2" />
          <path d={`M${x - 8} ${y} L${x + 8} ${y} L${x + 6} ${y + 13} L${x - 6} ${y + 13} Z`} fill="#f6efe4" />
          <ellipse cx={x} cy={y} rx="8" ry="2.4" fill="#6b4226" />
          <path d={`M${x + 8} ${y + 3} q6 2 0 7`} fill="none" stroke="#f6efe4" strokeWidth="2" />
        </g>
      ))}

      {/* the chair at the table's near end, by the door */}
      <g>
        <rect x="318" y="470" width="66" height="84" rx="14" fill="#2b2e33" />
        <rect x="324" y="476" width="54" height="10" rx="5" fill="#44484f" />
        <rect x="346" y="554" width="8" height="40" fill="#1e2024" />
        <rect x="322" y="592" width="56" height="6" rx="3" fill="#1e2024" />
      </g>

      {/* depth: the room darker toward the hinge side, away from the gap's light */}
      <rect width="396" height="626" fill="url(#mr-depth)" />
    </svg>
  );
}
