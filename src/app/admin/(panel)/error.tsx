"use client";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-xl border border-line bg-white p-8">
      <h2 className="text-lg font-medium text-navy">Something went wrong</h2>
      <p className="mt-2 text-sm text-muted">{error.message || "The admin request could not be completed."}</p>
      <button type="button" className="btn-primary mt-6" onClick={reset}>
        TRY AGAIN
      </button>
    </div>
  );
}
