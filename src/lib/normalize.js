export function normalizeListing(raw = {}) {
  const photos =
    Array.isArray(raw.photos) && raw.photos.length > 0
      ? raw.photos.map((p) => p.url || p)
      : raw.coverUrl
        ? [raw.coverUrl]
        : [];

  const amenities = Array.isArray(raw.amenities)
    ? raw.amenities.map((a) => a.slug || a.name || a)
    : [];

  return {
    id: String(raw.id ?? raw._id ?? raw.slug ?? ""),
    slug: raw.slug ?? "",
    title: raw.title ?? raw.name ?? "Untitled Property",
    category: raw.category?.slug ?? raw.category ?? "apartments",
    categoryName: raw.category?.name ?? "",
    categoryNameBn: raw.category?.nameBn ?? "",
    placeType: raw.placeType ?? "ENTIRE_PLACE",
    propertyType: raw.propertyType?.slug ?? raw.propertyType?.name ?? "",
    propertyTypeName: raw.propertyType?.name ?? "",
    propertyTypeBn: raw.propertyType?.nameBn ?? "",
    propertyTypeIcon: raw.propertyType?.icon ?? "",
    city: raw.city ?? "",
    areaName: raw.areaName ?? "",
    areaNameBn: raw.areaNameBn ?? "",
    location: raw.location?.name ?? "",
    price: Number(raw.price ?? raw.pricePerNight ?? 0),
    weekendPrice: raw.weekendPrice == null ? null : Number(raw.weekendPrice),
    cleaningFee: Number(raw.cleaningFee ?? 0),
    weeklyDiscountPct: Number(raw.weeklyDiscountPct ?? 0),
    monthlyDiscountPct: Number(raw.monthlyDiscountPct ?? 0),
    longStayNights: Number(raw.longStayNights ?? 0),
    longStayDiscountPct: Number(raw.longStayDiscountPct ?? 0),
    rating: Number(raw.rating ?? 0),
    reviewCount: Number(raw.reviewCount ?? 0),
    reviewTags: Array.isArray(raw.reviewTags) ? raw.reviewTags : [],
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    bedrooms: Number(raw.bedrooms ?? 0),
    beds: Number(raw.beds ?? 0),
    bathrooms: Number(raw.bathrooms ?? 0),
    maxGuests: Number(raw.maxGuests ?? 1),
    maxChildren: Number(raw.maxChildren ?? 0),
    maxInfants: Number(raw.maxInfants ?? 0),
    minNights: Number(raw.minNights ?? 1),
    maxNights: raw.maxNights ?? null,
    attachedBath: Boolean(raw.attachedBath),
    checkInTime: raw.checkInTime ?? "",
    checkOutTime: raw.checkOutTime ?? "",
    houseRules: raw.houseRules ?? "",
    bookingMode: raw.bookingMode ?? "",
    requestMessage: raw.requestMessage ?? "",
    isCoupleFriendly: Boolean(raw.isCoupleFriendly),
    petsAllowed: Boolean(raw.petsAllowed),
    hasAc: amenities.includes("ac"),
    hasWifi: amenities.includes("wifi"),
    hasSecurity: amenities.includes("security"),
    hasFan: amenities.includes("fan"),
    hasCleaningSupplies: amenities.includes("cleaning-supplies"),
    hasKitchen: amenities.includes("kitchen"),
    hasTv: amenities.includes("tv"),
    hasHotWater: amenities.includes("hot-water"),
    hasLift: amenities.includes("lift"),
    hasMicrowave: amenities.includes("microwave"),
    hasIron: amenities.includes("iron"),
    hasCctv: amenities.includes("cctv"),
    amenities,
    isInstant: raw.bookingMode === "INSTANT" || raw.isInstant,
    isFeatured: Boolean(raw.isFeatured),
    isSponsored: Boolean(raw.isSponsored),
    isWishlisted: Boolean(raw.isWishlisted),
    badges: Array.isArray(raw.badges) ? raw.badges : [],
    coverUrl: raw.coverUrl ?? photos[0] ?? "",
    photos,
    latitude: raw.latitude ?? null,
    longitude: raw.longitude ?? null,
    host: raw.host ?? null,
    cancellationPolicy: raw.cancellationPolicy ?? null,
    roomTypes: Array.isArray(raw.roomTypes) ? raw.roomTypes : [],
    shareUrl: raw.shareUrl ?? "",
    description: raw.description ?? "",
    status: raw.status ?? "",
  };
}

export function toList(payload) {
  const arr =
    payload?.data?.items ??
    payload?.data?.listings ??
    payload?.items ??
    payload?.listings ??
    payload?.data ??
    payload;
  return Array.isArray(arr) ? arr.map(normalizeListing) : [];
}

export function toItem(payload) {
  const item =
    payload?.data?.listing ?? payload?.data ?? payload?.listing ?? payload;
  return normalizeListing(item || {});
}
