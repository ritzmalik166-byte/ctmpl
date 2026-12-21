"use client";

import type { ReactNode } from "react";
import { useKindWordsReveal } from "../animations/KindWords.Reveal";

/** The kind words' <section>: the index cards dealt out and pinned, swinging on their pins on hover (see useKindWordsReveal). */
function KindWordsReveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useKindWordsReveal<HTMLElement>();
  return (
    <section ref={ref} className={className}>
      {children}
    </section>
  );
}

export default KindWordsReveal;
