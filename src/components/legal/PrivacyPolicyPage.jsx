export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <section className="rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-white to-orange-50/40 p-7 shadow-xs">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          Data Protection
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          How Ghuree collects, uses, and safeguards your personal information.
        </p>
      </section>

      <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Information We Collect
          </h2>
          <p className="mt-1">
            We collect account details (name, email, phone), booking dates,
            guest counts, and transaction references required to fulfill
            reservations. Card credentials are handled by PCI-compliant payment
            gateways.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            2. Purpose of Processing
          </h2>
          <p className="mt-1">
            Data is used for booking confirmation, host-guest communication,
            fraud prevention, customer support, and legal compliance.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Security &amp; Retention
          </h2>
          <p className="mt-1">
            We apply access controls and encrypted transport to protect records
            and retain transaction logs as required by applicable regulations.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Privacy Contact</p>
          <p className="mt-1">
            House 12, Road 04, Dhaka Cantonment, Dhaka-1206, Bangladesh • +88 01302-910737 • Trade License No: TRAD/DNCC/345230/2026
          </p>
        </div>
      </section>
    </div>
  );
}
