"use client";
import { useState } from "react";
import { useGet } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";
import ListingCard from "@/components/home/ListingCard";
import Status from "@/components/shared/Status";

export default function PackagesPage() {
  const [filters, setFilters] = useState({});
  const { data, isLoading, error } = useGet("packages", endpoints.packages, filters);
  const list = toList(data);

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Travel Packages</h1>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setFilters((prev) => ({ ...prev, category: undefined }))}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            !filters.category
              ? "bg-brand text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilters((prev) => ({ ...prev, category: "adventure" }))}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            filters.category === "adventure"
              ? "bg-brand text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand"
          }`}
        >
          Adventure
        </button>
        <button
          onClick={() => setFilters((prev) => ({ ...prev, category: "relaxation" }))}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            filters.category === "relaxation"
              ? "bg-brand text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand"
          }`}
        >
          Relaxation
        </button>
        <button
          onClick={() => setFilters((prev) => ({ ...prev, category: "cultural" }))}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
            filters.category === "cultural"
              ? "bg-brand text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:border-brand hover:text-brand"
          }`}
        >
          Cultural
        </button>
      </div>

      <Status loading={isLoading} error={error} empty={!list.length} emptyText="No packages found." />

      {!isLoading && !error && list.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}