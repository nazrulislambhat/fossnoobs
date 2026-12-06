"use client";

import { useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "@/components/Icons";

/**
 * Terminal-style code block: dark in both themes, window bar with a label and a copy button.
 * Copy strips leading "$ " prompts so pasted commands run.
 */
export function CodeBlock({ children, label = "Terminal" }: { children: React.ReactNode; label?: string }) {
  const pre = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    const text = pre.current?.innerText ?? "";
    const lines = text.split("\n");
    const hasPrompts = lines.some((l) => l.startsWith("$ "));
    const clean = hasPrompts ? lines.filter((l) => l.startsWith("$ ")).map((l) => l.slice(2)).join("\n") : text;
    try {
      await navigator.clipboard.writeText(clean.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <figure className="not-prose my-8 overflow-hidden rounded-card border border-black/40 bg-code-bg text-code-fg shadow-sm">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2">
        <span className="flex items-center gap-3">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-orange" />
            <span className="h-2.5 w-2.5 rounded-full bg-peach/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-lime/70" />
          </span>
          <span className="font-mono text-label uppercase tracking-[0.06em] text-white/60">{label}</span>
        </span>
        <button type="button" onClick={copy} className="inline-flex min-h-8 items-center gap-1.5 rounded-control px-2 text-caption text-white/70 transition-colors duration-150 hover:bg-white/10 hover:text-white" aria-label={copied ? "Copied" : "Copy code"}>
          {copied ? <CheckIcon className="h-3.5 w-3.5 text-lime" /> : <CopyIcon className="h-3.5 w-3.5" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>
      <pre ref={pre} tabIndex={0} className="overflow-x-auto p-5 font-mono text-[0.875rem] leading-[1.7] [&_code]:bg-transparent [&_code]:p-0 [&_code]:border-0">
        {children}
      </pre>
    </figure>
  );
}
