import Link from "next/link";

export default function NotFound() {
  return (
    <div className="site-frame pt-16">
      <div className="rounded-lg bg-black px-5 py-20 text-white md:px-12">
        <p className="font-mono text-yellow">$ cat page &mdash; No such file or directory</p>
        <h1 className="mt-4 text-h1 text-yellow">404: this page didn&apos;t pass.</h1>
        <Link href="/" className="btn mt-8 bg-yellow text-black">Back to the latest tests</Link>
      </div>
    </div>
  );
}
