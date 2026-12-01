import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">404 · Not found</p>
      <h1 className="display mt-4">
        Signal <span className="serif-accent text-accent">lost</span>.
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted">
        The page you are looking for has moved, been renamed or never existed. Let&apos;s get you back to something useful.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/services" className="btn btn-outline">Browse services</Link>
        <Link href="/shop" className="btn btn-ghost">Visit the store</Link>
      </div>
    </div>
  );
}
