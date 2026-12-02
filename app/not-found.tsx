import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-frame py-14 md:py-20">
      <div className="border border-line bg-coffee px-6 py-16 text-white md:p-16">
        <p className="font-mono text-label text-lime-text">$ cat page: No such file or directory</p>
        <h1 className="mt-6 font-serif text-display font-light">
          404.
          <br />
          <span className="text-orange">This page didn&apos;t pass.</span>
        </h1>
        <Link href="/" className="btn-primary mt-10">Back to the latest tests</Link>
      </div>
    </div>
  );
}
