export default function DeliveryPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <section className="rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-white to-orange-50/40 p-7 shadow-xs">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          Fulfillment &amp; Confirmation
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Delivery Policy
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          How booking confirmations, vouchers, and any physical items are
          delivered.
        </p>
      </section>

      <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Digital Booking Delivery
          </h2>
          <p className="mt-1">
            Confirmed reservations, booking codes, and check-in instructions are
            delivered immediately in your account dashboard and via registered
            email/notifications at no extra shipping cost.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            2. Physical Documents or Add-ons (If Applicable)
          </h2>
          <p className="mt-1">
            If a package includes physical vouchers or welcome kits within
            Bangladesh, dispatch timelines and BDT charges are communicated
            prior to confirmation.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Delivery Issues
          </h2>
          <p className="mt-1">
            If a confirmation does not appear after successful payment, contact
            support with your booking code or transaction ID.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Office &amp; License</p>
          <p className="mt-1">
            House 12, Road 04, Dhaka Cantonment, Dhaka-1206, Bangladesh • +88 01302-910737 • Trade License No: TRAD/DNCC/345230/2026
          </p>
        </div>
      </section>
    </div>
  );
}
