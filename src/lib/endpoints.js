export const endpoints = {
  // Auth
  login: "/api/v1/auth/login",
  signup: "/api/v1/auth/register",
  otpRequest: "/api/v1/auth/otp/request",
  otpVerify: "/api/v1/auth/otp/verify",
  refresh: "/api/v1/auth/refresh",
  logout: "/api/v1/auth/logout",
  googleLogin: "/api/v1/auth/google",
  appleLogin: "/api/v1/auth/apple",
  adminLogin: "/api/v1/auth/admin/login",

  // Users / Profile
  usersMe: "/api/v1/users/me",
  updateProfile: "/api/v1/users/me",
  deleteAccount: "/api/v1/users/me",
  usersMeProfile: "/api/v1/users/me/profile",

  // Health
  health: "/health",
  ready: "/ready",

  // Catalog
  categories: "/api/v1/categories",
  amenities: "/api/v1/amenities",
  propertyTypes: "/api/v1/property-types",
  locations: "/api/v1/locations",
  locationsPopular: "/api/v1/locations/popular",
  locationsSearch: "/api/v1/locations/search",
  cancellationPolicies: "/api/v1/cancellation-policies",

  // Home / Listings
  home: "/api/v1/home",
  listings: "/api/v1/listings",
  featuredListings: "/api/v1/listings/featured",
  listingReportReasons: "/api/v1/listings/report-reasons",
  listingById: (idOrSlug) => `/api/v1/listings/${idOrSlug}`,
  listingReviews: (id) => `/api/v1/listings/${id}/reviews`,
  listingCalendar: (id) => `/api/v1/listings/${id}/calendar`,
  listingQuote: (id) => `/api/v1/listings/${id}/quote`,
  listingReport: (id) => `/api/v1/listings/${id}/report`,

  // Wishlist
  wishlist: "/api/v1/wishlist",
  wishlistAdd: (listingId) => `/api/v1/wishlist/${listingId}`,
  wishlistRemove: (listingId) => `/api/v1/wishlist/${listingId}`,

  // Bookings (guest)
  bookings: "/api/v1/bookings",
  bookingsReviewTags: "/api/v1/bookings/review-tags",
  bookingsPayments: "/api/v1/bookings/payments",
  bookingById: (id) => `/api/v1/bookings/${id}`,
  bookingPay: (id) => `/api/v1/bookings/${id}/pay`,
  bookingCancelQuote: (id) => `/api/v1/bookings/${id}/cancel-quote`,
  bookingCancel: (id) => `/api/v1/bookings/${id}/cancel`,
  bookingReview: (id) => `/api/v1/bookings/${id}/review`,
  myBookings: "/api/v1/bookings/me",

  // Wallet
  wallet: "/api/v1/wallet",
  walletWithdraw: "/api/v1/wallet/withdraw",

  // Messaging
  conversations: "/api/v1/conversations",
  conversationsUnread: "/api/v1/conversations/unread",
  conversationById: (id) => `/api/v1/conversations/${id}`,
  conversationMessages: (id) => `/api/v1/conversations/${id}/messages`,
  conversationRead: (id) => `/api/v1/conversations/${id}/read`,

  // Host
  becomeHost: "/api/v1/host/become",
  hostProfile: "/api/v1/host/profile",
  hostProfileUpdate: "/api/v1/host/profile",
  hostVerification: "/api/v1/host/verification",
  hostOverview: "/api/v1/host/overview",
  hostPayoutMethod: "/api/v1/host/payout-method",
  hostStats: "/api/v1/host/stats",
  hostListings: "/api/v1/host/listings",
  hostListingById: (id) => `/api/v1/host/listings/${id}`,
  hostListingSubmit: (id) => `/api/v1/host/listings/${id}/submit`,
  hostListingVisibility: (id) => `/api/v1/host/listings/${id}/visibility`,
  hostCalendars: "/api/v1/host/calendars",
  hostListingCalendar: (id) => `/api/v1/host/listings/${id}/calendar`,
  hostBookings: "/api/v1/host/bookings",
  hostBookingById: (id) => `/api/v1/host/bookings/${id}`,
  hostBookingAccept: (id) => `/api/v1/host/bookings/${id}/accept`,
  hostBookingDecline: (id) => `/api/v1/host/bookings/${id}/decline`,
  hostBookingCancel: (id) => `/api/v1/host/bookings/${id}/cancel`,
  hostBookingCheckIn: (id) => `/api/v1/host/bookings/${id}/check-in`,
  hostReviews: "/api/v1/host/reviews",
  hostReviewReply: (id) => `/api/v1/host/reviews/${id}/reply`,
  hostEarnings: "/api/v1/host/earnings",
  hostPayouts: "/api/v1/host/payouts",
  hostPackages: "/api/v1/host/packages",
  hostPackageById: (id) => `/api/v1/host/packages/${id}`,
  hostPackageSubmit: (id) => `/api/v1/host/packages/${id}/submit`,
  hostPackageBookings: "/api/v1/host/package-bookings",
  hostPackageBookingAction: (id, action) => `/api/v1/host/package-bookings/${id}/${action}`,

  // Verification
  nidVerification: "/api/v1/me/nid-verification",

  // Travel packages
  packages: "/api/v1/packages",
  packageById: (idOrSlug) => `/api/v1/packages/${idOrSlug}`,
  packageRequests: (id) => `/api/v1/packages/${id}/requests`,
  myPackageBookings: "/api/v1/me/package-bookings",
  myPackageBookingCancel: (id) => `/api/v1/me/package-bookings/${id}/cancel`,

  // Notifications
  notifications: "/api/v1/notifications",
  notificationsUnreadCount: "/api/v1/notifications/unread-count",
  notificationsReadAll: "/api/v1/notifications/read-all",
  notificationRead: (id) => `/api/v1/notifications/${id}/read`,
  notificationDevices: "/api/v1/notifications/devices",

  // Uploads
  uploads: "/api/v1/uploads",

  // Content
  appConfig: "/api/v1/app-config",
  pageBySlug: (slug) => `/api/v1/pages/${slug}`,

  // Refund reasons
  refundReasons: "/api/v1/refund-reasons",

  // Reports
  myPaymentsPdf: "/api/v1/reports/my-payments.pdf",
  myEarningsPdf: "/api/v1/reports/my-earnings.pdf",
};