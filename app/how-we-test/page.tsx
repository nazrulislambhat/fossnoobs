import type { Metadata } from "next";
import { VerdictTag } from "@/components/Pill";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How we test",
  description: "Every FossNoobs post is built from commands run in clean Linux containers, with public logs and a human reviewer.",
  alternates: { canonical: "/how-we-test/" },
};

const steps = [
  { n: "01", title: "Clean containers", body: "Each test script runs in fresh Fedora, Ubuntu, Debian and Arch containers on GitHub Actions. Nothing is carried over between runs." },
  { n: "02", title: "Public logs", body: "Every command, its output and its exit code are saved. Each post links to the raw logs so you can check our work." },
  { n: "03", title: "Errors stay in", body: "When a step fails, the post shows the error and the fix that worked. That is usually the most useful part." },
  { n: "04", title: "Human review", body: `${site.reviewer} reviews every post before it goes live and adds a short reviewer's note.` },
];

export default function HowWeTest() {
  return (
    <div className="site-frame pt-10 md:pt-16">
      <header className="max-w-[48rem]">
        <p className="label text-ink-muted">Method</p>
        <h1 className="mt-4 font-serif text-display font-light">How we test</h1>
        <p className="mt-4 text-[1.125rem] text-ink-muted">If it wasn&apos;t run, it isn&apos;t published as tested.</p>
      </header>

      <ol className="mt-12 grid gap-6 md:grid-cols-2">
        {steps.map((s) => (
          <li key={s.n} className="border border-line bg-white p-6 md:p-8" data-reveal>
            <span className="label text-orange-deep">{s.n}</span>
            <h2 className="mt-4 font-serif text-h2 font-light">{s.title}</h2>
            <p className="mt-3 text-article">{s.body}</p>
          </li>
        ))}
      </ol>

      <section aria-labelledby="verdicts-title" className="mt-16 max-w-[70ch]">
        <h2 id="verdicts-title" className="section-title">What the verdicts mean</h2>
        <dl className="mt-6 space-y-5 text-article">
          <div><dt><VerdictTag verdict="works" /></dt><dd className="mt-2">Ran as written on that distro and version.</dd></div>
          <div><dt><VerdictTag verdict="works-with-fix" /></dt><dd className="mt-2">Needed a change, such as an extra package or a different command. The fix is in the post.</dd></div>
          <div><dt><VerdictTag verdict="broken" /></dt><dd className="mt-2">Failed and we found no reliable fix. The error is in the post.</dd></div>
        </dl>
      </section>

      <section aria-labelledby="limits-title" className="mt-16 max-w-[70ch]">
        <h2 id="limits-title" className="section-title">What we don&apos;t test</h2>
        <p className="mt-4 text-article">
          Containers can&apos;t honestly test hardware, GPU drivers, gaming, kernel modules or full desktop environments. When we mention those, the post says
          &ldquo;reported, not tested&rdquo;.
        </p>
      </section>
    </div>
  );
}
