"use client";
import { useGet, useDelete } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";
import ListingCard from "@/components/home/ListingCard";
import Status from "@/components/shared/Status";

export default function WishlistPage() {
  const { data, isLoading, error } = useGet("wishlist", endpoints.wishlist);
  const list = toList(data);

  const removeMutation = useDelete(["wishlist"]);

  const handleRemove = (listingId) => {
    removeMutation.mutate(endpoints.wishlistRemove(listingId));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Wishlist</h1>
      <Status
        loading={isLoading}
        error={error}
        empty={!list.length}
        emptyText="Your wishlist is empty."
      />
      {!isLoading && !error && list.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((item) => (
            <div key={item.id} className="relative group">
              <ListingCard
                item={{ ...item, isWishlisted: true }}
                onWishlist={handleRemove}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
