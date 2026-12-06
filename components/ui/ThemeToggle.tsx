"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "@/components/Icons";

/*
 * Light / dark switch. The first paint is set by an inline script in app/layout.tsx
 * (saved choice, else the system setting), so there is no flash. Choosing a theme here
 * saves it; until then the site follows the system.
 */
export const themeScript = `(function(){try{var s=localStorage.getItem('fn-theme');var d=s?s==='dark':matchMedia('(prefers-color-scheme: dark)').matches;var e=document.documentElement;e.classList.toggle('dark',d);e.classList.add('js')}catch(_){document.documentElement.classList.add('js')}})();`;

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      try {
        if (localStorage.getItem("fn-theme")) return;
      } catch {}
      document.documentElement.classList.toggle("dark", e.matches);
      setDark(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("fn-theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className={`icon-btn ${className}`}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={dark ?? undefined}
      title={dark ? "Light theme" : "Dark theme"}
    >
      <span className="relative h-5 w-5">
        <SunIcon className={`absolute inset-0 h-5 w-5 transition-all duration-250 ${dark ? "rotate-0 opacity-100" : "-rotate-90 opacity-0"}`} />
        <MoonIcon className={`absolute inset-0 h-5 w-5 transition-all duration-250 ${dark ? "rotate-90 opacity-0" : "rotate-0 opacity-100"}`} />
      </span>
    </button>
  );
}
