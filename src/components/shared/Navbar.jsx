"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";

const navItems = [
  { href: "/bookings", label: "My Bookings" },
  { href: "/wishlist", label: "Wishlist" },
  { href: "/messages", label: "Messages" },
  { href: "/packages", label: "Packages" },
  { href: "/notifications", label: "Notifications" },
  // { href: "/wallet", label: "Wallet" },
  // { href: "/reports", label: "Reports" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      setMenuOpen(false);
    }
  }, [user]);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    router.push("/login");
    router.refresh();
  };

  const displayName = user?.firstName || user?.name || user?.email || "Profile";

  const drawerPortal =
    mounted && user
      ? createPortal(
          <>
            <div
              className={`fixed inset-0 z-40 bg-slate-950/45 transition-opacity duration-300 xl:hidden ${
                menuOpen
                  ? "pointer-events-auto visible opacity-100"
                  : "pointer-events-none invisible opacity-0"
              }`}
              onClick={() => setMenuOpen(false)}
              aria-hidden={!menuOpen}
            />

            <aside
              className={`fixed top-16 right-0 z-50 flex h-[calc(100dvh-4rem)] w-80 max-w-[88vw] flex-col border-l border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out xl:hidden ${
                menuOpen
                  ? "visible translate-x-0"
                  : "pointer-events-none invisible translate-x-full"
              }`}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-3">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-bold text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {displayName}
                    </p>
                    {user.email && (
                      <p className="truncate text-xs text-slate-500">
                        {user.email}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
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

              <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-3">
                <Link
                  href="/host"
                  onClick={() => setMenuOpen(false)}
                  className={`flex shrink-0 items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition md:hidden ${
                    pathname === "/host"
                      ? "border-brand/40 bg-brand-soft text-brand"
                      : "border-brand/20 bg-brand-soft/60 text-brand hover:bg-brand-light"
                  }`}
                >
                  <span className="truncate">Earn by hosting</span>
                  <span className="ml-2 shrink-0 text-xs">→</span>
                </Link>

                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex shrink-0 items-center rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all duration-200 ${
                        isActive
                          ? "bg-brand-soft text-brand"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              <div className="shrink-0 border-t border-slate-100 p-3.5">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 active:scale-95"
                >
                  Logout
                </button>
              </div>
            </aside>
          </>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 text-xl font-black tracking-tight text-brand transition hover:opacity-90 sm:text-2xl"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-white shadow-sm transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9">
              G
            </span>
            <span>GHUREE</span>
          </Link>

          <nav className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-slate-600 sm:gap-2.5 lg:gap-3">
            {user && (
              <div className="hidden items-center gap-0.5 rounded-full bg-slate-100/90 p-1 xl:flex">
                {navItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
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
              className="hidden whitespace-nowrap rounded-full border border-brand/25 bg-brand-soft px-3 py-1.5 text-xs font-semibold text-brand transition hover:border-brand/50 hover:bg-brand-light md:inline-flex lg:px-3.5 lg:text-sm"
            >
              Earn by hosting
            </Link>

            {isLoading ? (
              <div className="h-9 w-20 animate-pulse rounded-full bg-slate-200/80 sm:w-24" />
            ) : user ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/profile"
                  className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2.5 text-slate-800 shadow-xs transition hover:border-brand/50 hover:shadow-sm sm:gap-2 sm:pl-1.5 sm:pr-3"
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={displayName}
                      className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-slate-200"
                    />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                      {displayName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="hidden max-w-[110px] truncate text-xs font-semibold sm:inline sm:text-sm">
                    {displayName}
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="hidden cursor-pointer whitespace-nowrap rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 active:scale-95 sm:inline-flex sm:text-sm"
                >
                  Logout
                </button>

                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label={menuOpen ? "Close menu" : "Open menu"}
                  aria-expanded={menuOpen}
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 transition hover:border-brand/50 hover:text-brand xl:hidden"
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
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/host"
                  className="whitespace-nowrap rounded-full border border-brand/25 bg-brand-soft px-2.5 py-1.5 text-xs font-semibold text-brand transition hover:border-brand/50 hover:bg-brand-light md:hidden"
                >
                  Host
                </Link>
                <Link
                  href="/login"
                  className="whitespace-nowrap rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-dark active:scale-95 sm:px-5 sm:text-sm"
                >
                  Login
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      {drawerPortal}
    </>
  );
}
