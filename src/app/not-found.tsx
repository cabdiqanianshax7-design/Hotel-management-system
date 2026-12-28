import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f6f3] px-6">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-50 text-[#c77900] ring-8 ring-amber-50/60">
          <span className="font-display text-2xl font-bold">?</span>
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#c77900]">404</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">Page not found</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          The page you are looking for doesn&apos;t exist or has been moved.
        </p>
        <Link href="/dashboard" className="btn-gold mt-6 inline-flex">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}