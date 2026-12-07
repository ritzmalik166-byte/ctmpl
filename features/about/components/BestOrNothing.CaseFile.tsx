import Image from "next/image";
import { bestOrNothingContent } from "../constants/about.constants";
import { Note, Tilted } from "./Paper";
import folderEmpty from "@/public/images/website/about/folder-empty.png";
import paperclip from "@/public/images/website/about/paperclip.png";
import paperBlank from "@/public/images/website/about/paper-blank.png";
import approved from "@/public/images/website/about/approved.png";

/**
 * The open case file (616 × 430 Figma px): the "Best or nothing." motto note
 * clipped on the left with an APPROVED stamp, the case sheet on the right.
 * Place it inside a ScaledStage.
 */
function CaseFile() {
  const { motto, caseFile } = bestOrNothingContent;

  return (
    <div className="absolute top-0 left-0 h-[430px] w-[616px]">
      <Image src={folderEmpty} alt="" width={616} height={380} className="absolute top-0 -left-[0.2px] h-[380px] w-[616.4px] max-w-none" />
      <Image src={paperclip} alt="" width={616} height={380} className="absolute top-0 -left-[0.2px] h-[380px] w-[616.4px] max-w-none" />
      <Image src={paperBlank} alt="" width={294} height={361} className="absolute top-[12.9px] left-[310.8px] h-[360.6px] w-[294.4px] max-w-none" />

      {/* the case sheet */}
      <dl>
        {caseFile.map((row) => (
          <div key={row.label}>
            <dt className="absolute left-[339px] font-typewriter text-[10px] leading-normal font-bold tracking-[1px] whitespace-nowrap text-terracotta-deep" style={{ top: row.top }}>
              {row.label}
            </dt>
            <dd className="absolute left-[339px] w-[236px] font-caveat text-[21px] leading-[22px] font-bold text-marker-navy" style={{ top: row.top + 13 }}>
              {row.value}
            </dd>
          </div>
        ))}
      </dl>

      <Tilted x={148.79} y={152.82} rotate={4}>
        <Note color="notepaper" className="h-[170px] w-[230px] whitespace-nowrap">
          <p className="absolute top-5 left-5 font-typewriter text-[11px] leading-normal font-bold tracking-[1.5px] text-terracotta-deep">{motto.label}</p>
          <p className="absolute top-[42px] left-5 text-[34px] leading-9 font-bold text-ink-warm">
            {motto.lines[0]}
            <br />
            {motto.lines[1]}
          </p>
        </Note>
      </Tilted>

      <Tilted x={142.65} y={304.42} rotate={8}>
        <Image src={approved} alt="Approved" width={156} height={64} className="h-[63.8px] w-[155.7px] max-w-none" />
      </Tilted>
    </div>
  );
}

export default CaseFile;
