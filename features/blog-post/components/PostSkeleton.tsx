import Container from "@/components/ui/Container";
import { PaperWall } from "@/features/about/components/Paper";

/** While a post loads: the hero's shapes in soft paper, gently pulsing. */
export function PostSkeleton() {
  const bar = "rounded-[4px] bg-[#e7d8c2] motion-safe:animate-pulse";
  return (
    <section aria-busy="true" aria-label="Loading the post" className="relative overflow-hidden bg-paper-wall">
      <PaperWall tint="peach" />
      <Container className="relative grid gap-12 pt-[132px] pb-24 lg:grid-cols-[minmax(0,1fr)_500px] lg:items-center lg:pt-[150px]">
        <div>
          <div className={`${bar} h-3 w-40`} />
          <div className={`${bar} mt-7 h-6 w-24`} />
          <div className={`${bar} mt-6 h-11 w-full`} />
          <div className={`${bar} mt-3 h-11 w-4/5`} />
          <div className={`${bar} mt-6 h-4 w-full max-w-[560px]`} />
          <div className={`${bar} mt-2.5 h-4 w-2/3`} />
        </div>
        <div className="aspect-[16/11] rotate-[-1.5deg] rounded-[10px] bg-white p-3 shadow-[0_18px_40px_rgb(61_41_20/0.15)]">
          <div className={`${bar} size-full`} />
        </div>
      </Container>
    </section>
  );
}
