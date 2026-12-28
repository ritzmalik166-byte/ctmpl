import Link from "next/link";
import { navigationServices, type NavigationService } from "@/config/navigation";

/** The white line drawings on the service tiles (24 × 24). */
export function MenuServiceIcon({ icon }: { icon: NavigationService["icon"] }) {
  const p = { fill: "none", stroke: "#ffffff", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-full">
      {icon === "newspaper" && (
        <>
          <path d="M5 4h12v15a1 1 0 0 0 1 1H6a2 2 0 0 1-2-2V5" {...p} />
          <path d="M17 8h3v11a1 1 0 0 1-2 0" {...p} />
          <path d="M8 8h6M8 12h6M8 16h4" {...p} />
        </>
      )}
      {icon === "radio" && (
        <>
          <path d="M9 7 16 3" {...p} />
          <rect x="3" y="7" width="18" height="13" rx="2" {...p} />
          <circle cx="9" cy="13.5" r="3" {...p} />
          <path d="M15 11h3M15 14h3M15 17h3" {...p} />
        </>
      )}
      {icon === "content" && (
        <>
          <path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z" {...p} />
          <path d="M14 3v5h5M8 12h8M8 16h5" {...p} />
        </>
      )}
      {icon === "web" && (
        <>
          <rect x="3" y="4" width="18" height="16" rx="2" {...p} />
          <path d="M3 8h18M9 12l-2 2 2 2M15 12l2 2-2 2" {...p} />
        </>
      )}
      {icon === "star" && <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" {...p} />}
      {icon === "digital" && (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2" {...p} />
          <path d="M9.5 14l2-2 1.5 1.5 2-2.5M11 18h2" {...p} />
        </>
      )}
      {icon === "influencer" && (
        <>
          <circle cx="9" cy="8" r="3.5" {...p} />
          <path d="M3 20c.8-3.8 3.2-5.5 6-5.5s5.2 1.7 6 5.5" {...p} />
          <path d="M18 13c-2-1.4-2.7-2.6-2-3.6.6-.8 1.6-.7 2 .1.5-.8 1.5-.9 2-.1.7 1 0 2.2-2 3.6z" {...p} />
        </>
      )}
      {icon === "cube" && (
        <>
          <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" {...p} />
          <path d="M4 7.5l8 4.5 8-4.5M12 12v9" {...p} />
        </>
      )}
      {icon === "palette" && (
        <>
          <path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.6-1-2.6 0-.9.7-1.5 1.7-1.5H17a4 4 0 0 0 4-4c0-4.5-4-8.2-9-8.2z" {...p} />
          <circle cx="7.5" cy="11" r="1.2" {...p} />
          <circle cx="10.5" cy="7" r="1.2" {...p} />
          <circle cx="15.5" cy="7.5" r="1.2" {...p} />
        </>
      )}
      {icon === "ai" && (
        <>
          <rect x="6" y="6" width="12" height="12" rx="2" {...p} />
          <path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M10 14.5l2-5 2 5M10.8 12.8h2.4" {...p} />
        </>
      )}
    </svg>
  );
}

type Layout = {
  /** The grid's left edge and top, inside the services paper. */
  left: number;
  /** The first row's top (cards sit this far below it). */
  top: number;
  columns: number;
  cardWidth: number;
  cardHeight: number;
  gapX: number;
  rowPitch: number;
  /** Desktop: the copy sits beside the tile, with a short line under each title; phones: under the tile, only the title. */
  beside: boolean;
  tile: number;
  titleSize: number;
};

const LAYOUTS = {
  desk: { left: 26, top: 78, columns: 2, cardWidth: 214, cardHeight: 88, gapX: 20, rowPitch: 106, beside: true, tile: 40, titleSize: 17 },
  mobile: { left: 20, top: 90, columns: 2, cardWidth: 152, cardHeight: 115, gapX: 14, rowPitch: 133, beside: false, tile: 38, titleSize: 16 },
} satisfies Record<string, Layout>;

const DASH_X = "repeating-linear-gradient(90deg, #b38f5c 0 5px, transparent 5px 10px)";
const DASH_Y = "repeating-linear-gradient(180deg, #b38f5c 0 5px, transparent 5px 10px)";

/**
 * The menu's service desks: one card per service page, two to a row, placed in the menu's stage px like the rest of the
 * generated menu, with dashed rules between rows and columns.
 */
export function MenuServiceGrid({ variant, onNavigate }: { variant: keyof typeof LAYOUTS; onNavigate: () => void }) {
  const l: Layout = LAYOUTS[variant];
  const rows = Math.ceil(navigationServices.length / l.columns);
  const width = l.columns * l.cardWidth + (l.columns - 1) * l.gapX;

  return (
    <>
      {navigationServices.map((service, i) => {
        const col = i % l.columns;
        const row = Math.floor(i / l.columns);
        return (
          <Link
            key={service.href}
            href={service.href} title={service.title}
            onClick={onNavigate}
            aria-label={`${service.title}: learn more`}
            data-service="card"
            className={`absolute group flex transition-[translate] duration-300 hover:-translate-y-0.5 ${l.beside ? "flex-row gap-3" : "flex-col gap-2"}`}
            style={{ left: l.left + col * (l.cardWidth + l.gapX), top: l.top + row * l.rowPitch, width: l.cardWidth, height: l.cardHeight }}
          >
            <span className="relative block shrink-0" style={{ width: l.tile + 2, height: l.tile + 2 }}>
              <span className="absolute rotate-6" style={{ left: 4, top: 4, width: l.tile, height: l.tile, backgroundColor: service.shade, borderRadius: 8 }} />
              <span className="absolute" style={{ left: 0, top: 0, width: l.tile, height: l.tile, backgroundColor: service.color, borderRadius: 8, boxShadow: "0px 2px 3px 0px rgba(64,41,20,0.2)", padding: 8 }}>
                <MenuServiceIcon icon={service.icon} />
              </span>
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-instrument font-bold text-[#2b2825]" style={{ fontSize: l.titleSize, lineHeight: `${l.titleSize + 3}px` }}>
                {service.title}
              </span>
              {l.beside && <span className="mt-1 font-inter text-[11.5px] leading-[15px] text-[#67625e]">{service.text}</span>}
              <span className="mt-2 w-fit border-b-[1.5px] border-[#d16a42] pb-[3px] font-inter text-[13px] leading-[15.73px] font-bold text-[#2b2825]">Learn more →</span>
            </span>
          </Link>
        );
      })}
      {Array.from({ length: rows - 1 }, (_, r) => (
        <span
          key={`row-${r}`}
          aria-hidden="true"
          className="absolute"
          style={{ left: l.left, top: l.top + r * l.rowPitch + (l.cardHeight + l.rowPitch) / 2 - 0.6, width, height: 1.2, backgroundImage: DASH_X }}
        />
      ))}
      {Array.from({ length: l.columns - 1 }, (_, c) => (
        <span
          key={`col-${c}`}
          aria-hidden="true"
          className="absolute"
          style={{ left: l.left + (c + 1) * (l.cardWidth + l.gapX) - l.gapX / 2 - 0.6, top: l.top + 2, width: 1.2, height: (rows - 1) * l.rowPitch + l.cardHeight - 4, backgroundImage: DASH_Y }}
        />
      ))}
    </>
  );
}
