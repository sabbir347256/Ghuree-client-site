export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <section className="rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-white to-orange-50/40 p-7 shadow-xs">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          Legal Agreement
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Effective Date: December 29, 2026 • Currency: BDT
        </p>
      </section>

      <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Bookings &amp; Pricing
          </h2>
          <p className="mt-1">
            All stay rates, fees, taxes, and checkout totals on Ghuree are
            displayed and settled in Bangladeshi Taka (BDT). Reservations are
            subject to date availability and host confirmation where applicable.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            2. Payments &amp; Verification
          </h2>
          <p className="mt-1">
            Payments must be completed within the stated window using approved
            gateway or wallet methods. Users must provide accurate contact and
            identification details.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Guest &amp; Host Conduct
          </h2>
          <p className="mt-1">
            Guests must follow property rules, check-in/check-out times, and
            occupancy limits. Hosts must deliver accurate listings and safe
            premises.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Business Contact</p>
          <p className="mt-1">
            House 12, Road 04, Dhaka Cantonment, Dhaka-1206, Bangladesh • +88 01302-910737 • Trade License No: TRAD/DNCC/345230/2026
          </p>
        </div>
      </section>
    </div>
  );
}
