"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Adds .is-visible to [data-reveal] elements as they scroll into view, staggered per batch. */
export function Reveal() {
  const pathname = usePathname();
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        // Elements entering together cascade in, 70ms apart (capped so nothing waits long).
        let n = 0;
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target as HTMLElement;
          el.style.setProperty("--reveal-delay", `${Math.min(n++, 6) * 70}ms`);
          el.classList.add("is-visible");
          // After the entrance, drop the delay so hover effects respond instantly.
          setTimeout(() => el.classList.add("is-settled"), 1300);
          io.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);
  return null;
}
