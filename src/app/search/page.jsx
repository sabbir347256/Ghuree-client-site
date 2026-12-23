"use client";

import { useMemo, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ListingCard from "@/components/home/ListingCard";
import Status from "@/components/shared/Status";
import { useGet, usePut } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .trim();
}

function SearchResultsContent() {
  const searchParams = useSearchParams();

  const filters = useMemo(
    () => ({
      category: searchParams.get("category") || undefined,
      search: searchParams.get("search") || undefined,
      checkIn: searchParams.get("checkIn") || undefined,
      checkOut: searchParams.get("checkOut") || undefined,
      guests: searchParams.get("guests") || undefined,
      areaName: searchParams.get("areaName") || undefined,
    }),
    [searchParams],
  );

  const params = useMemo(() => {
    const p = {};
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== "") {
        p[key] = value;
      }
    });
    return p;
  }, [filters]);

  const { data, isLoading, error } = useGet(
    ["search-listings", params],
    endpoints.listings,
    params,
  );

  const rawList = toList(data);

  const list = useMemo(() => {
    const areaNeedle = normalizeText(filters.areaName);
    const searchNeedle = normalizeText(filters.search);
    const categoryNeedle = normalizeText(filters.category);
    const guestsNum = filters.guests ? Number(filters.guests) : 0;

    return rawList.filter((item) => {
      if (categoryNeedle) {
        const itemCat = normalizeText(
          `${item.category || ""} ${item.categoryName || ""} ${item.propertyTypeName || ""}`,
        );
        if (!itemCat.includes(categoryNeedle)) return false;
      }

      if (areaNeedle) {
        const itemArea = normalizeText(
          `${item.areaName || ""} ${item.areaNameBn || ""} ${item.city || ""} ${item.address || ""}`,
        );
        if (!itemArea.includes(areaNeedle)) return false;
      }

      if (searchNeedle && !areaNeedle) {
        const haystack = normalizeText(
          `${item.title || ""} ${item.areaName || ""} ${item.areaNameBn || ""} ${item.city || ""} ${item.address || ""} ${item.propertyTypeName || ""}`,
        );
        if (!haystack.includes(searchNeedle)) return false;
      }

      if (guestsNum > 0 && item.maxGuests) {
        if (Number(item.maxGuests) < guestsNum) return false;
      }

      return true;
    });
  }, [
    rawList,
    filters.areaName,
    filters.search,
    filters.category,
    filters.guests,
  ]);

  const addToWishlistMutation = usePut(["wishlist"]);

  const handleWishlist = (listingId, e) => {
    e.preventDefault();
    e.stopPropagation();
    addToWishlistMutation.mutate({
      url: endpoints.wishlistAdd(listingId),
      body: {},
    });
  };

  const heading =
    filters.areaName ||
    filters.search ||
    (filters.category
      ? filters.category.charAt(0).toUpperCase() + filters.category.slice(1)
      : "Search Results");

  return (
    <div className="space-y-8 pb-8">
      <div className="flex flex-col gap-4 border-b border-orange-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand transition hover:text-brand-dark"
          >
            <span>←</span>
            <span>Back to Home</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {heading}
          </h1>
        </div>

        {!isLoading && !error && (
          <span className="w-fit rounded-full border border-orange-100 bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand">
            {list.length} {list.length === 1 ? "stay found" : "stays found"}
          </span>
        )}
      </div>

      <Status loading={isLoading} error={error} empty={!list.length} />

      {!isLoading && !error && list.length > 0 && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((item) => (
            <ListingCard
              key={item.id}
              item={item}
              onWishlist={handleWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<Status loading={true} />}>
      <SearchResultsContent />
    </Suspense>
  );
}
