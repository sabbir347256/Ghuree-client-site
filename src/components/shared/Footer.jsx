import Link from "next/link";
import Image from "next/image";
import logo from '../../images/GhureeLogo.jpeg';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-orange-200/80 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-600 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xl font-black tracking-tight text-brand"
            >
              <Image
                src={logo}
                alt="GHUREE"
                width={32}
                height={32}
                className="h-8 w-8 sm:h-9 sm:w-9 rounded-lg"
              />
              <span>GHUREE</span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-600">
              Verified stays and travel experiences across Bangladesh. All
              prices and payments are in BDT.
            </p>
            <Link
              href="/about"
              className="inline-block text-xs font-semibold text-brand hover:underline"
            >
              About Us →
            </Link>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Explore
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/" className="hover:text-brand">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-brand">
                  Packages
                </Link>
              </li>
              <li>
                <Link href="/host" className="hover:text-brand">
                  Earn by hosting
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-brand">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-brand">
                  Wishlist
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Policies
            </h3>
            <ul className="space-y-1.5 text-xs">
              <li>
                <Link href="/terms" className="hover:text-brand">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-brand">
                  Return &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-brand">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/delivery-policy" className="hover:text-brand">
                  Delivery Policy
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Office &amp; Compliance
            </h3>
            <p className="leading-relaxed text-slate-700">
              K A-77, Kalachadpur, Gulshan, Dhaka-1212
            </p>
            <p className="text-slate-600">Phone: +88 01302-910737</p>
            <p className="font-semibold text-slate-800">
              Trade License No: TRAD/DNCC/000000/2026
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-orange-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p className="font-medium text-slate-700">
            © {new Date().getFullYear()} Ghuree. All rights reserved.
          </p>
          <p>Currency: BDT (৳)</p>
        </div>
      </div>
    </footer>
  );
}
