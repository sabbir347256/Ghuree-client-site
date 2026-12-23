import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-50">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6 lg:px-8">
        <p className="font-semibold text-slate-700">© {new Date().getFullYear()} Travela. All rights reserved.</p>
        <div className="flex flex-wrap gap-5 justify-center">
          <Link href="/" className="hover:text-brand">Home</Link>
          <Link href="/packages" className="hover:text-brand">Packages</Link>
          <Link href="/host" className="hover:text-brand">Host</Link>
          <Link href="/bookings" className="hover:text-brand">Bookings</Link>
          <Link href="/wishlist" className="hover:text-brand">Wishlist</Link>
          <Link href="/messages" className="hover:text-brand">Messages</Link>
          <Link href="/wallet" className="hover:text-brand">Wallet</Link>
          <Link href="/reports" className="hover:text-brand">Reports</Link>
        </div>
      </div>
    </footer>
  );
}