"use client";

import { useEffect, useState } from "react";

// For the few sizes that live in JavaScript instead of CSS (carousel step
// distances, animation offsets): returns how much the site is currently
// scaled up for large screens — root font size ÷ 16. 1 on Joyce's Mac and
// anything smaller; up to 1.6 on big monitors (see `html { font-size }` in
// globals.css). Multiply a px constant by it so it grows with everything
// else. Server render and first paint use 1.
export function useRemScale(): number {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const read = () => setScale(parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1);
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);
  return scale;
}
