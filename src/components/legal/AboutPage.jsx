import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <section className="rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-white to-orange-50/40 p-7 shadow-xs">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          About Ghuree
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          About Us
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Ghuree connects travelers with verified stays, apartments, and local
          experiences across Bangladesh with transparent BDT pricing and secure
          booking workflows.
        </p>
      </section>

      <section className="space-y-4 rounded-3xl border border-orange-100 bg-white p-7 shadow-xs">
        <h2 className="text-xl font-bold text-slate-900">Our Story</h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Started to simplify short-stay and holiday bookings, Ghuree brings
          hosts and guests onto one reliable platform with clear cancellation
          rules, instant or request-based reservations, and dedicated customer
          support.
        </p>
        <div className="grid gap-4 pt-2 sm:grid-cols-2">
          <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4">
            <p className="text-xs font-bold uppercase text-orange-700">
              Office Address
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              House 12, Road 04, Dhaka Cantonment, Dhaka-1206, Bangladesh
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Phone: +880 1700-000000
            </p>
          </div>
          <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4">
            <p className="text-xs font-bold uppercase text-orange-700">
              Compliance &amp; Currency
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Trade License No: TRAD/DNCC/000000/2026
            </p>
            <p className="mt-1 text-xs text-slate-600">
              All listings and payments are processed in BDT.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold">
          <Link
            href="/terms"
            className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-orange-700 hover:bg-orange-100"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/refund-policy"
            className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-orange-700 hover:bg-orange-100"
          >
            Return &amp; Refund Policy
          </Link>
          <Link
            href="/privacy-policy"
            className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-orange-700 hover:bg-orange-100"
          >
            Privacy Policy
          </Link>
          <Link
            href="/delivery-policy"
            className="rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2 text-orange-700 hover:bg-orange-100"
          >
            Delivery Policy
          </Link>
        </div>
      </section>
    </div>
  );
}
