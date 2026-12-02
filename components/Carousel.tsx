"use client";

import { useRef } from "react";

/** Horizontal scroll-snap row with pill arrow buttons, like the episode carousels. */
export function Carousel({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 16), behavior: "smooth" });
  };
  return (
    <div>
      <div className="mb-4 flex justify-end gap-2">
        <button type="button" onClick={() => move(-1)} className="btn border-[1.5px] border-black" aria-label={`Previous ${label}`}>
          ←
        </button>
        <button type="button" onClick={() => move(1)} className="btn border-[1.5px] border-black" aria-label={`Next ${label}`}>
          →
        </button>
      </div>
      <ul
        ref={ref}
        aria-label={label}
        className="grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col gap-4 overflow-x-auto pb-2 [scrollbar-width:none] sm:auto-cols-[40%] lg:auto-cols-[calc((100%-48px)/4)]"
      >
        {children}
      </ul>
    </div>
  );
}
