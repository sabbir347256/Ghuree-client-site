"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import SearchBar from "./SearchBar";
import ListingCard from "./ListingCard";
import Status from "@/components/shared/Status";
import { useGet, usePut } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";

const types = [
  { label: "All Stays", value: undefined },
  { label: "Apartments", value: "apartments" },
  { label: "Rooms", value: "rooms" },
  { label: "Hotels", value: "hotels" },
];

const HERO_IMAGE =
  "https://travela-storage.solidy.io/travela-public/listings/seed/73ca16b133b75eb91208.jpg";

function extractLocationName(loc) {
  if (!loc) return "";
  if (typeof loc === "string") return loc;
  return loc.areaName || loc.name || loc.title || loc.city || loc.slug || "";
}

export default function Home() {
  const router = useRouter();
  const [locationQuery, setLocationQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(locationQuery.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [locationQuery]);

  const goToSearch = useCallback(
    (nextFilters = {}) => {
      const qs = new URLSearchParams();
      Object.entries(nextFilters).forEach(([key, value]) => {
        if (
          value !== undefined &&
          value !== null &&
          String(value).trim() !== ""
        ) {
          qs.set(key, String(value).trim());
        }
      });
      const query = qs.toString();
      router.push(query ? `/search?${query}` : "/search");
    },
    [router],
  );

  const { data, isLoading, error } = useGet("listings", endpoints.listings);
  const { data: featuredData } = useGet(
    "featured-listings",
    endpoints.featuredListings,
  );
  useGet("home", endpoints.home);

  const { data: popularLocationsData } = useGet(
    "locations-popular",
    endpoints.locationsPopular || "/api/v1/locations/popular",
  );
  const { data: allLocationsData } = useGet(
    "locations-all",
    endpoints.locations || "/api/v1/locations",
  );
  const { data: searchLocationsData, isFetching: isSearchingLocations } =
    useGet(
      ["locations-search", debouncedQuery],
      debouncedQuery
        ? endpoints.locationsSearch || "/api/v1/locations/search"
        : null,
      debouncedQuery ? { q: debouncedQuery } : undefined,
    );

  const list = toList(data);
  const featured = toList(featuredData);

  const popularLocations = useMemo(() => {
    const raw = toList(popularLocationsData);
    return raw
      .map((loc) => ({
        name: extractLocationName(loc),
        subtitle: loc?.city || loc?.areaNameBn || "",
      }))
      .filter((l) => l.name)
      .slice(0, 8);
  }, [popularLocationsData]);

  const locationSuggestions = useMemo(() => {
    const source = debouncedQuery ? searchLocationsData : allLocationsData;
    const raw = toList(source);
    const seen = new Set();

    return raw
      .map((loc) => ({
        name: extractLocationName(loc),
        subtitle: loc?.city || loc?.areaNameBn || "",
      }))
      .filter((l) => {
        if (!l.name) return false;
        const key = l.name.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 6);
  }, [debouncedQuery, searchLocationsData, allLocationsData]);

  const addToWishlistMutation = usePut(["wishlist"]);

  const handleWishlist = (listingId, e) => {
    e.preventDefault();
    e.stopPropagation();
    addToWishlistMutation.mutate({
      url: endpoints.wishlistAdd(listingId),
      body: {},
    });
  };

  const handleCategoryChange = (category) => {
    if (!category) return;
    goToSearch({ category });
  };

  const handleAreaClick = (areaName) => {
    setShowSuggestions(false);
    goToSearch({ areaName });
  };

  const handleSelectLocation = (name) => {
    setLocationQuery(name);
    setShowSuggestions(false);
    goToSearch({ areaName: name });
  };

  const handleSearch = (v) => {
    const query = (v?.search ?? locationQuery ?? "").trim();
    setShowSuggestions(false);
    goToSearch({
      search: query || undefined,
      checkIn: v?.checkIn || undefined,
      checkOut: v?.checkOut || undefined,
      guests: v?.guests || undefined,
    });
  };

  const grouped = useMemo(() => {
    const groups = {};
    list.forEach((item) => {
      const key = item.areaName || item.city || "Featured Stays";
      if (!groups[key]) groups[key] = [];
      groups[key].push(item);
    });
    return Object.entries(groups);
  }, [list]);

  return (
    <div className="space-y-10 pb-6">
      <section className="relative overflow-hidden rounded-[2rem] border border-brand-light bg-brand-soft shadow-sm">
        <div
          className="absolute inset-y-0 right-0 w-full bg-cover bg-center md:w-[60%]"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-soft via-brand-soft/95 to-white/40 md:via-brand-soft/85 md:to-transparent" />

        <div className="relative z-10 max-w-4xl px-6 py-14 sm:px-12 sm:py-18 lg:py-22">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/90 px-3.5 py-1 text-xs font-semibold tracking-wide text-brand shadow-xs">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Discover Verified Stays Across Bangladesh
          </div>

          <h1 className="mt-4 text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Find Your Perfect
            <br />
            <span className="text-brand">Stay &amp; Getaway</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Book curated apartments, cozy rooms, boutique hotels, and scenic
            resorts with instant confirmation and transparent pricing.
          </p>

          <div className="relative mt-8 rounded-2xl border-2 border-brand/25 bg-white p-2 shadow-lg shadow-brand/10">
            <SearchBar
              value={locationQuery}
              onChange={(val) => {
                const nextVal =
                  typeof val === "string" ? val : val?.search || "";
                setLocationQuery(nextVal);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              onSearch={handleSearch}
            />

            {showSuggestions &&
              (locationSuggestions.length > 0 || isSearchingLocations) && (
                <div className="absolute left-2 right-2 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-xl">
                  <div className="flex items-center justify-between border-b border-orange-50 bg-brand-soft/40 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <span>
                      {debouncedQuery
                        ? `Locations matching "${debouncedQuery}"`
                        : "All Locations"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSuggestions(false)}
                      className="cursor-pointer text-slate-500 hover:text-brand"
                    >
                      Close
                    </button>
                  </div>

                  {isSearchingLocations ? (
                    <div className="px-4 py-3 text-xs font-medium text-slate-500">
                      Searching locations...
                    </div>
                  ) : (
                    <ul className="max-h-60 divide-y divide-orange-50 overflow-y-auto">
                      {locationSuggestions.map((loc) => (
                        <li key={loc.name}>
                          <button
                            type="button"
                            onClick={() => handleSelectLocation(loc.name)}
                            className="flex w-full cursor-pointer items-center justify-between px-4 py-2.5 text-left text-sm transition hover:bg-brand-soft/60"
                          >
                            <span className="font-semibold text-slate-800">
                              {loc.name}
                            </span>
                            {loc.subtitle && (
                              <span className="text-xs text-slate-500">
                                {loc.subtitle}
                              </span>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
          </div>

          {popularLocations.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Popular:
              </span>
              {popularLocations.map((loc) => (
                <button
                  key={loc.name}
                  type="button"
                  onClick={() => handleAreaClick(loc.name)}
                  className="cursor-pointer rounded-full border border-brand/20 bg-white/90 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-brand hover:text-brand"
                >
                  {loc.name}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-white/90 px-3.5 py-1.5 shadow-xs">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Verified Hosts
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-white/90 px-3.5 py-1.5 shadow-xs">
              Instant Booking
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/15 bg-white/90 px-3.5 py-1.5 shadow-xs">
              Best Price Guarantee
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-4 border-b border-orange-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-fit flex-wrap items-center gap-2 rounded-2xl border border-orange-100 bg-brand-soft/60 p-1.5">
          {types.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={() => handleCategoryChange(t.value)}
              className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                !t.value
                  ? "bg-white text-brand shadow-sm ring-1 ring-brand/15"
                  : "text-slate-600 hover:bg-white/70 hover:text-brand"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {!isLoading && !error && (
          <p className="text-sm font-medium text-slate-500">
            Showing{" "}
            <span className="font-bold text-slate-900">{list.length}</span>{" "}
            {list.length === 1 ? "stay" : "stays"}
          </p>
        )}
      </div>

      <Status loading={isLoading} error={error} empty={!list.length} />

      {!isLoading && !error && (
        <>
          {featured.length > 0 && (
            <section className="space-y-5">
              <div className="flex items-end justify-between border-b border-orange-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand">
                    Handpicked
                  </span>
                  <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Featured Stays
                  </h2>
                </div>
                <span className="rounded-full border border-brand/15 bg-brand-soft px-3.5 py-1 text-xs font-bold text-brand">
                  {featured.length} stays
                </span>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((item) => (
                  <ListingCard
                    key={item.id}
                    item={item}
                    onWishlist={handleWishlist}
                  />
                ))}
              </div>
            </section>
          )}

          {grouped.length > 0 && (
            <div className="space-y-12">
              {grouped.map(([area, items]) => (
                <section key={area} className="space-y-5">
                  <div className="flex items-end justify-between border-b border-orange-100 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Explore
                      </span>
                      <h2
                        onClick={() => handleAreaClick(area)}
                        className="group flex cursor-pointer items-center gap-2 text-2xl font-extrabold tracking-tight text-slate-900 transition-colors hover:text-brand"
                      >
                        <span>{area}</span>
                        <span className="text-sm font-medium text-orange-300 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-brand">
                          →
                        </span>
                      </h2>
                    </div>
                    <span className="rounded-full border border-orange-100 bg-brand-soft/70 px-3.5 py-1 text-xs font-bold text-brand">
                      {items.length} {items.length === 1 ? "stay" : "stays"}
                    </span>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {items.map((item) => (
                      <ListingCard
                        key={item.id}
                        item={item}
                        onWishlist={handleWishlist}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
