"use client";
import { useState } from "react";
import Link from "next/link";
import { usePut, useDelete } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";

export default function ListingCard({ item, onWishlist }) {
  const [isWishlisted, setIsWishlisted] = useState(item.isWishlisted || false);
  const addToWishlistMutation = usePut(["wishlist"]);
  const removeFromWishlistMutation = useDelete(["wishlist"]);

  const image = item.coverUrl || item.photos?.[0];
  const price = item.price ?? 0;
  const badge = item.badges?.[0];
  const location = [item.areaName, item.city].filter(Boolean).join(", ");

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onWishlist) {
      onWishlist(item.id, e);
    } else {
      if (isWishlisted) {
        removeFromWishlistMutation.mutate(endpoints.wishlistRemove(item.id), {
          onSuccess: () => setIsWishlisted(false),
        });
      } else {
        addToWishlistMutation.mutate(
          { url: endpoints.wishlistAdd(item.id), body: {} },
          {
            onSuccess: () => setIsWishlisted(true),
          },
        );
      }
    }
  };

  return (
    <Link
      href={`/listing/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand hover:shadow-md"
    >
      <div className="relative h-48 w-full overflow-hidden bg-brand-soft">
        {image ? (
          <img
            src={image}
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-sm text-brand">
            No Image
          </div>
        )}

        {badge && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-sm">
            {badge}
          </span>
        )}

        {item.isInstant && (
          <span className="absolute right-3 top-3 rounded-full bg-brand/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
            Instant
          </span>
        )}

        <button
          onClick={handleWishlist}
          disabled={
            addToWishlistMutation.isPending ||
            removeFromWishlistMutation.isPending
          }
          className="absolute top-3 right-3 rounded-full bg-white/90 p-1.5 text-slate-600 hover:bg-brand-soft hover:text-brand shadow-sm transition-colors"
          aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
        >
          {isWishlisted ? (
            <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          )}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="truncate font-medium text-slate-500">
            {item.propertyType || item.category || "Stay"}
          </span>
          {item.rating > 0 ? (
            <span className="flex shrink-0 items-center gap-1 font-semibold text-slate-800">
              <span className="text-brand">★</span>
              {Number(item.rating).toFixed(2)}
              {item.reviewCount > 0 && (
                <span className="font-normal text-slate-400">
                  ({item.reviewCount})
                </span>
              )}
            </span>
          ) : (
            <span className="shrink-0 font-semibold text-brand">New</span>
          )}
        </div>

        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-brand">
          {item.title}
        </h3>

        {location && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{location}</p>
        )}

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-600">
          {item.maxGuests > 0 && <span>{item.maxGuests} guests</span>}
          {item.bedrooms > 0 && <span>• {item.bedrooms} bed</span>}
          {item.bathrooms > 0 && <span>• {item.bathrooms} bath</span>}
          {item.hasAc && <span>• AC</span>}
        </div>

        <div className="mt-auto flex items-baseline justify-between border-t border-slate-100 pt-3 mt-3">
          <div>
            <span className="text-base font-extrabold text-brand">
              BDT {Number(price).toLocaleString()}
            </span>
            <span className="ml-1 text-xs text-slate-500">per day</span>
          </div>
          {item.weekendPrice != null && (
            <span className="text-[11px] text-slate-400">
              Wknd: {Number(item.weekendPrice).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
