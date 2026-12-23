"use client";

export default function Status({ loading, error, empty, emptyText = "No listings found." }) {
  if (loading) {
    return (
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-2xl border border-slate-100 bg-slate-100"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
        {error?.response?.data?.message || error?.message || "Something went wrong."}
      </div>
    );
  }

  if (empty) {
    return (
      <div className="rounded-2xl border border-brand-light bg-brand-soft/50 p-10 text-center text-sm text-slate-600">
        {emptyText}
      </div>
    );
  }

  return null;
}