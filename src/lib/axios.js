import axios from "axios";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/signup",
  "/packages",
  "/search",
  "/about",
  "/terms",
  "/refund-policy",
  "/privacy-policy",
  "/delivery-policy",
];

function isPublicRoute(pathname) {
  if (!pathname) return false;
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith("/listing/")) return true;
  return false;
}

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "https://travela-api.solidy.io",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const reqUrl = error.config?.url || "";
    const isAuthEndpoint =
      reqUrl.includes("/auth/login") ||
      reqUrl.includes("/auth/register") ||
      reqUrl.includes("/auth/refresh");

    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      !isAuthEndpoint
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");

      const currentPath = window.location.pathname;
      if (!isPublicRoute(currentPath)) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
