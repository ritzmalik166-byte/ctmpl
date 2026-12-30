"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPage } from "@/lib/visits/tracker";

/** Tells the visit tracker which page is open. Renders nothing; needs a Suspense boundary (usePathname on /[slug]). */
export default function VisitTracker() {
  const pathname = usePathname();
  useEffect(() => trackPage(pathname), [pathname]);
  return null;
}
