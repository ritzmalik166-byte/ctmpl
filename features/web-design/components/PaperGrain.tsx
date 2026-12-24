import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import paperWall from "@/public/images/website/about/paper-wall.png";

/**
 * The paper's fibres, laid over a drawn scene (multiplied in, faintly), so
 * flat shapes read as cut card like the painted scenes on the other floors.
 */
function PaperGrain({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 opacity-45 mix-blend-multiply", className)}>
      <Image src={paperWall} alt="Paper texture" title="Paper texture" fill sizes="50vw" className="object-cover" />
    </div>
  );
}

export default PaperGrain;
