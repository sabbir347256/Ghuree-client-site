"use client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import Button from "@/components/shared/Button";

export default function ListingForm() {
  const router = useRouter();
  const { register, handleSubmit } = useForm({
    defaultValues: {
      category: "apartments",
      placeType: "ENTIRE_PLACE",
      city: "Dhaka",
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      maxGuests: 2,
      hasAc: true,
      attachedBath: true,
      isInstant: true,
    },
  });
  const mutation = usePost(endpoints.listings, ["listings", "host-listings"]);

  const onSubmit = (values) => {
    const photos = values.coverUrl ? [values.coverUrl] : [];
    mutation.mutate(
      {
        ...values,
        price: Number(values.price),
        weekendPrice: values.weekendPrice ? Number(values.weekendPrice) : null,
        bedrooms: Number(values.bedrooms),
        beds: Number(values.beds),
        bathrooms: Number(values.bathrooms),
        maxGuests: Number(values.maxGuests),
        latitude: values.latitude ? Number(values.latitude) : null,
        longitude: values.longitude ? Number(values.longitude) : null,
        photos,
      },
      {
        onSuccess: () => router.push("/host"),
      },
    );
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-brand-light bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Create New Listing</h1>
      <p className="mt-1 text-sm text-slate-500">Fill in property details matching Travela schema.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Title</label>
          <input
            {...register("title", { required: true })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="Cozy AC Studio near Bashundhara City | Block G"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Area Name (EN)</label>
          <input
            {...register("areaName", { required: true })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Area Name (BN)</label>
          <input
            {...register("areaNameBn")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">City</label>
          <input
            {...register("city", { required: true })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
          <select
            {...register("category")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          >
            <option value="apartments">Apartments</option>
            <option value="rooms">Rooms</option>
            <option value="hotels">Hotels</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Property Type (EN)</label>
          <input
            {...register("propertyType")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="Studio Apartment"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Property Type (BN)</label>
          <input
            {...register("propertyTypeBn")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            placeholder="স্টুডিও অ্যাপার্টমেন্ট"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Price (BDT / day)</label>
          <input
            type="number"
            {...register("price", { required: true })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Weekend Price</label>
          <input
            type="number"
            {...register("weekendPrice")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Cover Image URL</label>
          <input
            {...register("coverUrl")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Latitude</label>
          <input
            type="text"
            {...register("latitude")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Longitude</label>
          <input
            type="text"
            {...register("longitude")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Bedrooms</label>
          <input
            type="number"
            {...register("bedrooms")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Beds</label>
          <input
            type="number"
            {...register("beds")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Bathrooms</label>
          <input
            type="number"
            {...register("bathrooms")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Max Guests</label>
          <input
            type="number"
            {...register("maxGuests")}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
          />
        </div>

        <div className="sm:col-span-2 flex flex-wrap gap-6 pt-2 text-sm text-slate-700">
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("hasAc")} className="rounded border-slate-300 text-brand focus:ring-brand" /> Has AC
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("attachedBath")} className="rounded border-slate-300 text-brand focus:ring-brand" /> Attached Bath
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" {...register("isInstant")} className="rounded border-slate-300 text-brand focus:ring-brand" /> Instant Book
          </label>
        </div>

        {mutation.isError && (
          <p className="sm:col-span-2 text-xs text-red-600">
            {mutation.error?.response?.data?.message || "Failed to publish listing."}
          </p>
        )}

        <div className="sm:col-span-2 pt-2">
          <Button type="submit" disabled={mutation.isPending} className="w-full py-2.5">
            {mutation.isPending ? "Publishing..." : "Publish Listing"}
          </Button>
        </div>
      </form>
    </div>
  );
}