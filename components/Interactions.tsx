"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUp } from "./Icons";

/*
 * Site-wide interaction layer (one listener per event, delegated):
 * - [data-tilt="max-degrees"]: 3D tilt toward the pointer. Sets --rx/--ry (deg), --rx-raw/--ry-raw,
 *   --tx/--ty (-1..1) and --mx/--my (px) on the element; .tilt / .spotlight children use them.
 *   Fine pointers only, and never under prefers-reduced-motion.
 * - html.is-scrolled once the page moves (header shadow, compact header).
 * - --progress (0..1) on html: reading progress bar and the back-to-top ring.
 * - Back-to-top button after one screen of scrolling.
 */
export function Interactions() {
  const pathname = usePathname();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const max = root.scrollHeight - window.innerHeight;
        root.classList.toggle("is-scrolled", y > 8);
        root.style.setProperty("--progress", max > 0 ? Math.min(1, y / max).toFixed(4) : "0");
        setShowTop(y > window.innerHeight);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let current: HTMLElement | null = null;
    let frame = 0;

    const reset = (el: HTMLElement) => {
      el.classList.remove("is-tilting");
      for (const k of ["--rx", "--ry", "--rx-raw", "--ry-raw", "--tx", "--ty"]) el.style.removeProperty(k);
    };

    const onMove = (e: PointerEvent) => {
      if (!fine.matches || still.matches || e.pointerType !== "mouse") return;
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-tilt]") ?? null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      const { clientX, clientY } = e;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const px = (clientX - r.left) / r.width; // 0..1
        const py = (clientY - r.top) / r.height;
        const max = el.dataset.tilt ? Number(el.dataset.tilt) : 6;
        const tx = (px - 0.5) * 2; // -1..1
        const ty = (py - 0.5) * 2;
        el.classList.add("is-tilting");
        el.style.setProperty("--ry", `${(tx * max).toFixed(2)}deg`);
        el.style.setProperty("--rx", `${(-ty * max).toFixed(2)}deg`);
        el.style.setProperty("--rx-raw", (tx * 18).toFixed(2));
        el.style.setProperty("--ry-raw", (-ty * 18).toFixed(2));
        el.style.setProperty("--tx", tx.toFixed(3));
        el.style.setProperty("--ty", ty.toFixed(3));
        el.style.setProperty("--mx", `${(clientX - r.left).toFixed(0)}px`);
        el.style.setProperty("--my", `${(clientY - r.top).toFixed(0)}px`);
      });
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  const toTop = () => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={showTop ? 0 : -1}
      aria-hidden={!showTop}
      className={`fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full border border-border bg-surface text-fg transition-[opacity,transform,box-shadow] duration-300 ease-out hover:-translate-y-1 md:bottom-8 md:right-8 ${
        showTop ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
      style={{ boxShadow: "var(--shadow-lg)" }}
    >
      {/* Progress ring: how far down the page you are. */}
      <svg viewBox="0 0 48 48" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="none" stroke="var(--border)" strokeWidth="2" />
        <circle
          cx="24" cy="24" r="22" fill="none" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round"
          pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: "calc(1 - var(--progress, 0))" }}
        />
      </svg>
      <ArrowUp className="relative h-4 w-4" />
    </button>
  );
}

/** Thin bar at the very top that fills as you read (article pages). */
export function ReadingProgress() {
  return <div aria-hidden="true" className="read-progress" />;
}
