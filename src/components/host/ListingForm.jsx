"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { toList } from "@/lib/normalize";
import api from "@/lib/axios";
import Button from "@/components/shared/Button";

const UPLOAD_URL = endpoints.upload || "/api/v1/uploads";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function toCleanUuid(value) {
  const v = String(value || "").trim();
  return UUID_REGEX.test(v) ? v : undefined;
}

function getOptionId(item) {
  return item?.id || item?.uuid || item?.value || "";
}

function getOptionLabel(item, fallback = "Option") {
  return (
    item?.name ||
    item?.title ||
    item?.label ||
    item?.areaName ||
    item?.city ||
    fallback
  );
}

async function uploadSelectedPhotos(files, fieldName = "file") {
  const items = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append(fieldName, file);

    const res = await api.post(UPLOAD_URL, formData, {
      params: { folder: "listings" },
      headers: { "Content-Type": undefined },
    });

    const data = res?.data?.data;
    const key = String(data?.key || "").trim();
    const url = String(data?.url || "").trim();

    if (!key || !url) {
      throw new Error(`Missing key/url for ${file.name}`);
    }

    items.push({ key, url });
  }

  return items;
}

const STEPS = [
  "Property & Type",
  "Location",
  "Rooms & Amenities",
  "Photos & Details",
  "Rules & Pricing",
  "Booking & Policy",
];

const PLACE_TYPES = [
  {
    value: "ENTIRE_PLACE",
    title: "Entire Place",
    desc: "Guests have the whole place to themselves.",
  },
  {
    value: "PRIVATE_ROOM",
    title: "Private Room",
    desc: "Guests have their own room plus access to shared spaces.",
  },
  {
    value: "SHARED_ROOM",
    title: "Shared Room",
    desc: "Guests sleep in a room or common area that may be shared.",
  },
];

const BD_AREAS = [
  { area: "Bashundhara R/A", city: "Dhaka" },
  { area: "Gulshan", city: "Dhaka" },
  { area: "Banani", city: "Dhaka" },
  { area: "Dhanmondi", city: "Dhaka" },
  { area: "Uttara", city: "Dhaka" },
  { area: "Mirpur", city: "Dhaka" },
  { area: "Mohammadpur", city: "Dhaka" },
  { area: "Baridhara", city: "Dhaka" },
  { area: "Aftab Nagar", city: "Dhaka" },
  { area: "Badda", city: "Dhaka" },
  { area: "Banasree", city: "Dhaka" },
  { area: "Motijheel", city: "Dhaka" },
  { area: "Cantonment", city: "Dhaka" },
  { area: "Savar", city: "Dhaka" },
  { area: "Gazipur", city: "Gazipur" },
  { area: "Narayanganj", city: "Narayanganj" },
  { area: "Cox's Bazar", city: "Cox's Bazar" },
  { area: "Chattogram City", city: "Chattogram" },
  { area: "Sylhet City", city: "Sylhet" },
  { area: "Sreemangal", city: "Moulvibazar" },
  { area: "Rajshahi City", city: "Rajshahi" },
  { area: "Khulna City", city: "Khulna" },
  { area: "Barishal City", city: "Barishal" },
  { area: "Rangpur City", city: "Rangpur" },
  { area: "Mymensingh City", city: "Mymensingh" },
  { area: "Cumilla City", city: "Cumilla" },
  { area: "Bogura", city: "Bogura" },
  { area: "Bandarban", city: "Bandarban" },
  { area: "Rangamati", city: "Rangamati" },
  { area: "Khagrachhari", city: "Khagrachhari" },
  { area: "Kuakata", city: "Patuakhali" },
  { area: "Saint Martin's Island", city: "Cox's Bazar" },
];

const AMENITY_OPTIONS = [
  "Cleaning Supplies",
  "Kitchen",
  "Refrigerator",
  "Smart TV",
  "Hot Water",
  "Washing Machine",
  "Free Parking",
  "Lift",
  "Generator Backup",
  "Balcony",
  "Swimming Pool",
  "Dedicated Workspace",
  "Microwave",
  "Iron",
  "CCTV",
  "Breakfast",
];

export default function ListingForm() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [selectedPhotos, setSelectedPhotos] = useState([]);
  const [uploadedPhotoKeys, setUploadedPhotoKeys] = useState([]);
  const [uploadedPhotoUrls, setUploadedPhotoUrls] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const { data: locationsData } = useGet(
    "listing-form-locations",
    endpoints.locations || "/api/v1/locations",
  );
  const { data: categoriesData } = useGet(
    "listing-form-categories",
    endpoints.categories || "/api/v1/categories",
  );
  const { data: propertyTypesData } = useGet(
    "listing-form-property-types",
    endpoints.propertyTypes || "/api/v1/property-types",
  );
  const { data: cancellationPoliciesData } = useGet(
    "listing-form-cancellation-policies",
    endpoints.cancellationPolicies || "/api/v1/cancellation-policies",
  );

  const locationOptions = useMemo(() => toList(locationsData), [locationsData]);
  const categoryOptions = useMemo(
    () => toList(categoriesData),
    [categoriesData],
  );
  const propertyTypeOptions = useMemo(
    () => toList(propertyTypesData),
    [propertyTypesData],
  );
  const cancellationPolicyOptions = useMemo(
    () => toList(cancellationPoliciesData),
    [cancellationPoliciesData],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      propertyTypeId: "",
      categoryId: "",
      placeType: "ENTIRE_PLACE",
      locationId: "",
      area: "Bashundhara R/A",
      city: "Dhaka",
      address: "",
      latitude: 23.8103,
      longitude: 90.4125,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      attachedBath: true,
      maxGuests: 2,
      maxChildren: 0,
      maxInfants: 0,
      minNights: 1,
      maxNights: 30,
      title: "",
      description: "",
      checkInTime: "14:00",
      checkOutTime: "11:00",
      isCoupleFriendly: false,
      petsAllowed: false,
      houseRules: "",
      basePrice: 2500,
      weekendPrice: "",
      cleaningFee: 0,
      longStayNights: 3,
      longStayDiscountPct: 0,
      weeklyDiscountPct: 0,
      monthlyDiscountPct: 0,
      bookingMode: "INSTANT",
      requestMessage: "",
      cancellationPolicyId: "",
    },
  });

  const placeType = watch("placeType");
  const bookingMode = watch("bookingMode");
  const titleVal = watch("title") || "";
  const descVal = watch("description") || "";

  const photoPreviews = useMemo(
    () =>
      selectedPhotos.map((file, idx) => ({
        id: `${file.name}-${file.size}-${idx}`,
        name: file.name,
        url: URL.createObjectURL(file),
      })),
    [selectedPhotos],
  );

  useEffect(() => {
    return () => {
      photoPreviews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [photoPreviews]);

  const mutation = usePost("/api/v1/host/listings", [
    "listings",
    "host-listings",
  ]);

  const toggleAmenity = (item) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const handlePhotoChange = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    setUploadError("");
    setIsUploading(true);

    try {
      const uploaded = await uploadSelectedPhotos(files, "file");
      setSelectedPhotos((prev) => [...prev, ...files]);
      setUploadedPhotoKeys((prev) => [...prev, ...uploaded.map((x) => x.key)]);
      setUploadedPhotoUrls((prev) => [...prev, ...uploaded.map((x) => x.url)]);
    } catch (err) {
      setUploadError(
        err?.response?.data?.message ||
          err?.message ||
          "Photo upload failed. Please check token and upload field.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const removePhoto = (index) => {
    setSelectedPhotos((prev) => prev.filter((_, i) => i !== index));
    setUploadedPhotoKeys((prev) => prev.filter((_, i) => i !== index));
    setUploadedPhotoUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleAreaSelect = (e) => {
    const chosenArea = e.target.value;
    setValue("area", chosenArea);
    const matched = BD_AREAS.find((item) => item.area === chosenArea);
    if (matched) {
      setValue("city", matched.city);
    }
  };

  const onSubmit = async (values) => {
    setUploadError("");

    if (isUploading) {
      setUploadError("Photos are still uploading. Please wait.");
      return;
    }

    const cleanUrls = Array.from(
      new Set(
        uploadedPhotoUrls.map((u) => String(u || "").trim()).filter(Boolean),
      ),
    );

    if (cleanUrls.length < 5) {
      setUploadError(
        "Upload at least 5 photos through the app before submitting.",
      );
      return;
    }

    const numOr = (val, fallback) => {
      const n = Number(val);
      return Number.isFinite(n) ? n : fallback;
    };

    const basePrice = Math.max(1, numOr(values.basePrice, 1));
    const hasWeekendPrice =
      values.weekendPrice !== "" &&
      values.weekendPrice !== null &&
      values.weekendPrice !== undefined;

    const rawPayload = {
      title: values.title.trim(),
      description: values.description.trim(),
      propertyTypeId: toCleanUuid(values.propertyTypeId),
      placeType: values.placeType,
      categoryId: toCleanUuid(values.categoryId),
      locationId: toCleanUuid(values.locationId),
      address: values.address.trim(),
      area: values.area.trim(),
      city: values.city.trim(),
      latitude: numOr(values.latitude, 23.8103),
      longitude: numOr(values.longitude, 90.4125),
      maxGuests: Math.max(1, numOr(values.maxGuests, 1)),
      maxChildren: Math.max(0, numOr(values.maxChildren, 0)),
      maxInfants: Math.max(0, numOr(values.maxInfants, 0)),
      minNights: Math.max(1, numOr(values.minNights, 1)),
      maxNights: Math.max(1, numOr(values.maxNights, 30)),
      bedrooms: Math.max(1, numOr(values.bedrooms, 1)),
      beds: Math.max(1, numOr(values.beds, 1)),
      bathrooms: Math.max(0.5, numOr(values.bathrooms, 1)),
      attachedBath: Boolean(values.attachedBath),
      checkInTime: values.checkInTime || "14:00",
      checkOutTime: values.checkOutTime || "11:00",
      houseRules: values.houseRules?.trim() || undefined,
      basePrice,
      weekendPrice: hasWeekendPrice
        ? Math.max(1, numOr(values.weekendPrice, basePrice))
        : basePrice,
      cleaningFee: Math.max(0, numOr(values.cleaningFee, 0)),
      weeklyDiscountPct: Math.min(
        90,
        Math.max(0, numOr(values.weeklyDiscountPct, 0)),
      ),
      monthlyDiscountPct: Math.min(
        90,
        Math.max(0, numOr(values.monthlyDiscountPct, 0)),
      ),
      longStayNights: Math.max(2, numOr(values.longStayNights, 3)),
      longStayDiscountPct: Math.min(
        90,
        Math.max(0, numOr(values.longStayDiscountPct, 0)),
      ),
      bookingMode: values.bookingMode,
      requestMessage:
        values.bookingMode === "REQUEST"
          ? values.requestMessage?.trim() || undefined
          : undefined,
      isCoupleFriendly: Boolean(values.isCoupleFriendly),
      petsAllowed: Boolean(values.petsAllowed),
      cancellationPolicyId: toCleanUuid(values.cancellationPolicyId),
      amenities: selectedAmenities,
      photos: cleanUrls,
    };

    const cleanPayload = Object.fromEntries(
      Object.entries(rawPayload).filter(([, value]) => value !== undefined),
    );

    console.log("CREATE LISTING PAYLOAD:", cleanPayload);

    mutation.mutate(cleanPayload, {
      onSuccess: (res) => {
        console.log("CREATED:", res);
        router.push("/host");
      },
      onError: (err) => {
        console.error("CREATE ERROR:", err?.response?.data || err);
      },
    });
  };

  const apiErrors = mutation.error?.response?.data?.errors;

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-orange-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-brand">{STEPS[step]}</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-orange-50">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Property Type &amp; Place Type
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Property Type
                </label>
                <select
                  {...register("propertyTypeId", {
                    required: "Please select a property type",
                  })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value="">Select property type</option>
                  {propertyTypeOptions.map((opt) => (
                    <option key={getOptionId(opt)} value={getOptionId(opt)}>
                      {getOptionLabel(opt, "Property Type")}
                    </option>
                  ))}
                </select>
                {errors.propertyTypeId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.propertyTypeId.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Category
                </label>
                <select
                  {...register("categoryId", {
                    required: "Please select a category",
                  })}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  <option value="">Select category</option>
                  {categoryOptions.map((opt) => (
                    <option key={getOptionId(opt)} value={getOptionId(opt)}>
                      {getOptionLabel(opt, "Category")}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p className="mt-1 text-xs text-red-600">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700">
                What type of place will guests have?
              </p>
              <div className="grid gap-3">
                {PLACE_TYPES.map((pt) => {
                  const active = placeType === pt.value;
                  return (
                    <button
                      key={pt.value}
                      type="button"
                      onClick={() => setValue("placeType", pt.value)}
                      className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                        active
                          ? "border-brand bg-brand-soft/60"
                          : "border-slate-200 bg-white hover:border-brand/50"
                      }`}
                    >
                      <p className="font-bold text-slate-900">{pt.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{pt.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              Where&apos;s your place located?
            </h2>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Location Zone
              </label>
              <select
                {...register("locationId", {
                  required: "Please select a location",
                })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              >
                <option value="">Select location</option>
                {locationOptions.map((opt) => (
                  <option key={getOptionId(opt)} value={getOptionId(opt)}>
                    {getOptionLabel(opt, "Location")}
                  </option>
                ))}
              </select>
              {errors.locationId && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.locationId.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Area (Bangladesh)
                </label>
                <select
                  {...register("area", { required: true })}
                  onChange={handleAreaSelect}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
                >
                  {BD_AREAS.map((item) => (
                    <option key={item.area} value={item.area}>
                      {item.area} ({item.city})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  City
                </label>
                <input
                  {...register("city", { required: true })}
                  placeholder="Dhaka"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                House, road, block
              </label>
              <input
                type="text"
                {...register("address", { required: true })}
                placeholder="House 166/5, Road 4, Block G"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  {...register("latitude", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  {...register("longitude", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-extrabold text-slate-900">
              Basics &amp; Amenities
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Bedrooms
                </label>
                <input
                  type="number"
                  min={1}
                  {...register("bedrooms", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Beds
                </label>
                <input
                  type="number"
                  min={1}
                  {...register("beds", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Bathrooms
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={0.5}
                  {...register("bathrooms", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Max Adults
                </label>
                <input
                  type="number"
                  min={1}
                  {...register("maxGuests", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Max Children
                </label>
                <input
                  type="number"
                  min={0}
                  {...register("maxChildren", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Max Infants
                </label>
                <input
                  type="number"
                  min={0}
                  {...register("maxInfants", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input
                type="checkbox"
                {...register("attachedBath")}
                className="rounded border-slate-300 text-brand focus:ring-brand"
              />
              Attached bathroom
            </label>

            <div>
              <p className="mb-2 text-xs font-semibold text-slate-700">
                Amenities
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {AMENITY_OPTIONS.map((item) => {
                  const active = selectedAmenities.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleAmenity(item)}
                      className={`cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-semibold transition ${
                        active
                          ? "border-brand bg-brand-soft text-brand"
                          : "border-slate-200 bg-white text-slate-700 hover:border-brand/50"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Photos, Title &amp; Description
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                <label>Upload Photos (minimum 5)</label>
                <span
                  className={
                    uploadedPhotoUrls.length >= 5
                      ? "text-emerald-600"
                      : "text-amber-600"
                  }
                >
                  {uploadedPhotoUrls.length} / 5 uploaded
                </span>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 bg-brand-soft/40 px-4 py-6 text-center transition hover:border-brand">
                <span className="text-sm font-bold text-brand">
                  {isUploading
                    ? "Uploading photos..."
                    : "Click to choose & upload photos"}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  PNG, JPG, WEBP supported (multiple select)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={isUploading}
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>

              {photoPreviews.length > 0 && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {photoPreviews.map((photo, idx) => (
                    <div
                      key={photo.id}
                      className="group relative overflow-hidden rounded-xl border border-orange-100 bg-slate-50"
                    >
                      <img
                        src={photo.url}
                        alt={photo.name}
                        className="h-24 w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(idx)}
                        className="absolute right-1.5 top-1.5 cursor-pointer rounded-full bg-slate-900/75 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {uploadError && (
                <p className="text-xs text-red-600">{uploadError}</p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <label>Title (at least 5 characters)</label>
                <span>{titleVal.length}/120</span>
              </div>
              <input
                {...register("title", {
                  required: "Title is required",
                  minLength: {
                    value: 5,
                    message: "Write a title (at least 5 characters)",
                  },
                  maxLength: 120,
                })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <label>Describe your place (at least 30 characters)</label>
                <span>{descVal.length}/10000</span>
              </div>
              <textarea
                {...register("description", {
                  required: "Description is required",
                  minLength: {
                    value: 30,
                    message: "Describe your place (at least 30 characters)",
                  },
                  maxLength: 10000,
                })}
                rows={4}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Check-in, Rules &amp; Pricing
            </h2>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Check-in Time
                </label>
                <input
                  type="time"
                  {...register("checkInTime")}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Check-out Time
                </label>
                <input
                  type="time"
                  {...register("checkOutTime")}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Minimum Nights
                </label>
                <input
                  type="number"
                  min={1}
                  {...register("minNights", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-700">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  {...register("isCoupleFriendly")}
                  className="rounded border-slate-300 text-brand focus:ring-brand"
                />
                Couple friendly
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  {...register("petsAllowed")}
                  className="rounded border-slate-300 text-brand focus:ring-brand"
                />
                Pets allowed
              </label>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                House rules
              </label>
              <textarea
                {...register("houseRules")}
                rows={2}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Rent per night (BDT)
                </label>
                <input
                  type="number"
                  min={1}
                  {...register("basePrice", {
                    required: true,
                    valueAsNumber: true,
                  })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Weekend price (Fri &amp; Sat)
                </label>
                <input
                  type="number"
                  {...register("weekendPrice")}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Cleaning fee (per stay)
                </label>
                <input
                  type="number"
                  min={0}
                  {...register("cleaningFee", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Long stay nights
                </label>
                <input
                  type="number"
                  min={2}
                  {...register("longStayNights", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Long stay %
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  {...register("longStayDiscountPct", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  7+ nights %
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  {...register("weeklyDiscountPct", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  28+ nights %
                </label>
                <input
                  type="number"
                  min={0}
                  max={90}
                  {...register("monthlyDiscountPct", { valueAsNumber: true })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <h2 className="text-xl font-extrabold text-slate-900">
              Decide how guests book &amp; Cancellation policy
            </h2>

            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setValue("bookingMode", "INSTANT")}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                  bookingMode === "INSTANT"
                    ? "border-brand bg-brand-soft/60"
                    : "border-slate-200 bg-white hover:border-brand/50"
                }`}
              >
                <p className="font-bold text-slate-900">Instant Book</p>
                <p className="mt-1 text-xs text-slate-600">
                  Guests book and pay right away.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setValue("bookingMode", "REQUEST")}
                className={`cursor-pointer rounded-2xl border p-4 text-left transition ${
                  bookingMode === "REQUEST"
                    ? "border-brand bg-brand-soft/60"
                    : "border-slate-200 bg-white hover:border-brand/50"
                }`}
              >
                <p className="font-bold text-slate-900">
                  Approve every request
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  You have 24 hours to accept.
                </p>
              </button>
            </div>

            {bookingMode === "REQUEST" && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Request message (optional)
                </label>
                <textarea
                  {...register("requestMessage")}
                  rows={2}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Cancellation Policy
              </label>
              <select
                {...register("cancellationPolicyId")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              >
                <option value="">Select cancellation policy</option>
                {cancellationPolicyOptions.map((opt) => (
                  <option key={getOptionId(opt)} value={getOptionId(opt)}>
                    {getOptionLabel(opt, "Policy")}
                  </option>
                ))}
              </select>
            </div>

            {mutation.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <p className="font-semibold">
                  {mutation.error?.response?.data?.message ||
                    "Validation failed while creating listing."}
                </p>
                {Array.isArray(apiErrors) && apiErrors.length > 0 && (
                  <ul className="mt-1 list-disc pl-4">
                    {apiErrors.map((err, i) => (
                      <li key={i}>
                        {typeof err === "string"
                          ? err
                          : `${err.field || err.path || ""}: ${err.message}`}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-orange-100 pt-4">
          <Button
            type="button"
            outline
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            Back
          </Button>

          {step < STEPS.length - 1 ? (
            <Button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            >
              Next
            </Button>
          ) : (
            <Button type="submit" disabled={isUploading || mutation.isPending}>
              {isUploading
                ? "Uploading..."
                : mutation.isPending
                  ? "Publishing..."
                  : "Submit for review"}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
