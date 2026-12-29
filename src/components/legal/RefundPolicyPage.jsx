export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12">
      <section className="rounded-3xl border border-orange-200/80 bg-gradient-to-r from-orange-50 via-white to-orange-50/40 p-7 shadow-xs">
        <span className="inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700">
          Cancellations &amp; Refunds
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          Return &amp; Refund Policy
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          All refunds are calculated in BDT based on booking status and policy
          windows.
        </p>
      </section>

      <section className="space-y-5 rounded-3xl border border-orange-100 bg-white p-7 text-sm leading-relaxed text-slate-600 shadow-xs">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            1. Cancellation Eligibility
          </h2>
          <p className="mt-1">
            Refund percentages depend on how early a booking is cancelled before
            check-in, as shown during cancellation quote review.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            2. Refund Timeline &amp; Method
          </h2>
          <p className="mt-1">
            Eligible refunds are issued to the original payment method or Ghuree
            wallet within 7 to 14 business days after approval, excluding
            non-refundable gateway charges if applicable.
          </p>
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900">
            3. Failed or Expired Bookings
          </h2>
          <p className="mt-1">
            If a payment settles after a booking expires, the verified amount is
            credited to the customer&apos;s wallet or refunded per support
            review.
          </p>
        </div>
        <div className="rounded-2xl border border-orange-100 bg-orange-50/50 p-4 text-xs text-slate-700">
          <p className="font-bold text-slate-900">Support Desk</p>
          <p className="mt-1">
            House 12, Road 04, Dhaka Cantonment, Dhaka-1206, Bangladesh •+88 01302-910737 • Trade License No: TRAD/DNCC/345230/2026
          </p>
        </div>
      </section>
    </div>
  );
}
