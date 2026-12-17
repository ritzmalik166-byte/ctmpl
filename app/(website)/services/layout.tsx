import type { ReactNode } from "react";

/** /services and every service floor: from 1450px they grow by up to 20% (see --hs in globals.css). */
export default function ServicesLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <span hidden className="wide-page" />
      {children}
    </>
  );
}
