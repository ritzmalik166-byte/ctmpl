"use client";

import { useCallback, useEffect, useState } from "react";

/** Seconds left on a resend timer; `start(n)` (re)starts it. */
export function useCountdown() {
  const [left, setLeft] = useState(0);

  useEffect(() => {
    if (left <= 0) return;
    const id = window.setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [left]);

  const start = useCallback((seconds: number) => setLeft(seconds), []);
  return { left, start };
}
