import type { Metadata } from "next";
import { VerdictBadge } from "@/components/ui/Badge";
import { Breadcrumbs, SectionHeader } from "@/components/ui/Navigation";

export const metadata: Metadata = {
  title: "How we test",
  description: "Every FossNoobs guide with commands is tested in clean Fedora, Ubuntu, Debian and Arch systems before it is published.",
  alternates: { canonical: "/how-we-test/" },
};

const steps = [
  { n: "01", title: "Clean systems", body: "Before a guide is published, its commands run in fresh Fedora, Ubuntu, Debian and Arch containers. Nothing is carried over between runs." },
  { n: "02", title: "Public logs", body: "Every command, its output and its exit code are saved, and the guide links to them so you can check our work." },
  { n: "03", title: "Errors stay in", body: "If a step fails on a distro, the guide shows the error and the fix that worked, so you're not left stuck." },
  { n: "04", title: "Human review", body: "A person reads and approves every post before it goes live, tested or not." },
];

export default function HowWeTest() {
  return (
    <div className="site-frame pt-6 md:pt-10">
      <Breadcrumbs items={[{ label: "How we test" }]} />
      <header className="mt-8 grid max-w-[48rem] gap-3">
        <p className="label text-fg-muted"><span className="text-accent">~/</span>method</p>
        <h1 className="heading text-display">How we test</h1>
        <p className="text-lead text-fg-muted">
          Guides that ask you to run commands carry a &ldquo;Tested&rdquo; badge with the date. Here is what that badge means. News, reviews and explainers are checked against official sources instead.
        </p>
      </header>

      <ol className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((s) => (
          <li key={s.n} className="rounded-card border border-border bg-surface p-6" data-reveal>
            <span className="font-mono text-label text-link">{s.n}</span>
            <h2 className="heading mt-4 text-h3">{s.title}</h2>
            <p className="mt-3 text-small text-fg-muted">{s.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="verdicts-title">
          <SectionHeader id="verdicts-title" title="What the results mean" path="verdicts" />
          <dl className="mt-6 grid gap-5 text-body">
            <div className="grid gap-2"><dt><VerdictBadge verdict="works" /></dt><dd className="text-fg-muted">Ran as written on that distro and version.</dd></div>
            <div className="grid gap-2"><dt><VerdictBadge verdict="works-with-fix" /></dt><dd className="text-fg-muted">Needed a change, such as an extra package or a different command. The fix is in the post.</dd></div>
            <div className="grid gap-2"><dt><VerdictBadge verdict="broken" /></dt><dd className="text-fg-muted">Failed and we found no reliable fix. The error is in the post.</dd></div>
          </dl>
        </section>
        <section aria-labelledby="limits-title">
          <SectionHeader id="limits-title" title="What we don't test" path="limits" />
          <p className="mt-6 text-body text-fg-muted">
            Containers can&apos;t honestly test hardware, GPU drivers, gaming, kernel modules or full desktop environments. When we mention those, the post says &ldquo;reported, not tested&rdquo;.
          </p>
        </section>
      </div>
    </div>
  );
}
