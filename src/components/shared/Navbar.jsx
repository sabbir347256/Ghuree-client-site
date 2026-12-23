"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

const navItems = [
  { href: "/bookings", label: "My Bookings" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/messages", label: "Messages" },
  { href: "/packages", label: "Packages" },
  { href: "/notifications", label: "Notifications" },
  { href: "/wallet", label: "Wallet" },
  { href: "/reports", label: "Reports" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setMenuOpen(false);
    }
  }, [user]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    router.push("/login");
    router.refresh();
  };

  const displayName = user?.firstName || user?.name || user?.email || "Profile";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-2 text-2xl font-black tracking-tight text-brand transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-white shadow-sm transition-transform duration-300 group-hover:scale-105">
            G
          </span>
          <span>GHUREE</span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3 lg:gap-4 text-sm font-medium text-slate-600">
          {user && (
            <div className="hidden xl:flex items-center gap-1 rounded-full bg-slate-100/80 p-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-300 ${
                      isActive
                        ? "bg-white text-brand shadow-sm"
                        : "text-slate-600 hover:bg-white/60 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          )}

          <Link
            href="/host"
            className="rounded-full border border-brand/25 bg-brand-soft px-3.5 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-brand transition hover:border-brand/50 hover:bg-brand-light"
          >
            Earn by hosting
          </Link>

          {isLoading ? (
            <div className="h-9 w-24 animate-pulse rounded-full bg-slate-200/80" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-3 text-slate-800 shadow-xs transition hover:border-brand/50 hover:shadow-sm"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={displayName}
                    className="h-7 w-7 rounded-full object-cover ring-1 ring-slate-200"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {displayName.charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="hidden sm:inline max-w-[120px] truncate text-xs sm:text-sm font-semibold">
                  {displayName}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="hidden sm:inline-flex cursor-pointer rounded-full bg-slate-900 px-4 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 active:scale-95"
              >
                Logout
              </button>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:border-brand/50 hover:text-brand xl:hidden"
              >
                {menuOpen ? (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                ) : (
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    />
                  </svg>
                )}
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-brand px-5 py-1.5 text-xs sm:text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark active:scale-95"
            >
              Login
            </Link>
          )}
        </nav>
      </div>

      {user && (
        <div
          className={`fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-xs transition-opacity duration-500 xl:hidden ${
            menuOpen
              ? "opacity-100 pointer-events-auto"
              : "opacity-0 pointer-events-none"
          }`}
          onClick={() => setMenuOpen(false)}
        />
      )}

      {user && (
        <aside
          className={`fixed top-16 right-0 z-50 h-[calc(100vh-4rem)] w-72 max-w-[85vw] border-l border-slate-200 bg-white p-5 shadow-2xl transition-transform duration-500 ease-in-out xl:hidden ${
            menuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {displayName}
              </p>
              {user.email && (
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
            >
              <svg
                className="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-300 ${
                    isActive
                      ? "bg-brand-soft text-brand"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <button
              onClick={handleLogout}
              className="w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-95"
            >
              Logout
            </button>
          </div>
        </aside>
      )}
    </header>
  );
}
