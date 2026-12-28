"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f6f6f3] px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#c77900]">Something went wrong</p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900">Unexpected error</h1>
        <p className="mt-3 text-sm leading-6 text-slate-500">
          An error occurred while loading this page. Please try again.
        </p>
        <button onClick={reset} className="btn-gold mt-6 inline-flex">
          Try again
        </button>
      </div>
    </div>
  );
}