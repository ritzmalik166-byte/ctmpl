import { cn } from "@/lib/utils/cn";
import RenderingRender from "./Rendering.Render";
import type { Illustration } from "./types";

/**
 * A card's or the polaroid's picture, covering its slot. With a creative it
 * plays the render (Rendering.Render: blueprint → buckets → light pass, then a
 * 3D tilt); without one the slot is plain paper with a faint hatch, so the
 * layout still holds. The creatives carry their own rounded corners.
 */
function RenderingPicture({ illustration, sizes, className }: { illustration: Illustration; sizes: string; className?: string }) {
  if (illustration.image) {
    return (
      <div className={cn("relative rounded-[12px]", className)}>
        <RenderingRender image={illustration.image} alt={illustration.alt} sizes={sizes} />
      </div>
    );
  }
  return (
    <div className={cn("relative overflow-hidden rounded-[2px] bg-[#efe6d6]", className)}>
      <span
        role="img"
        aria-label={illustration.alt}
        className="absolute inset-0 bg-[repeating-linear-gradient(135deg,transparent_0_14px,rgb(201_164_114/0.14)_14px_15px)]"
      />
    </div>
  );
}

export default RenderingPicture;
