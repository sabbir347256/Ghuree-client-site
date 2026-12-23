"use client";
import api from "@/lib/axios";
import { endpoints } from "@/lib/endpoints";
import Button from "@/components/shared/Button";

export default function MyReports() {
  const downloadPdf = async (url, filename) => {
    const response = await api.get(url, { responseType: "blob" });
    const blobUrl = window.URL.createObjectURL(new Blob([response.data], { type: "application/pdf" }));
    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(blobUrl);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 rounded-3xl border border-brand-light bg-white p-8 shadow-sm">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">My PDF Reports</h1>
        <p className="mt-1 text-sm text-slate-500">
          Download your payment history and host earnings statements.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold text-slate-900">My Payments Report</h3>
          <p className="mt-1 text-xs text-slate-500">GET {endpoints.myPaymentsPdf}</p>
          <Button
            className="mt-4 w-full"
            onClick={() => downloadPdf(endpoints.myPaymentsPdf, "my-payments.pdf")}
          >
            Download PDF
          </Button>
        </div>

        <div className="rounded-2xl border border-slate-200 p-5">
          <h3 className="font-bold text-slate-900">My Earnings Report</h3>
          <p className="mt-1 text-xs text-slate-500">GET {endpoints.myEarningsPdf}</p>
          <Button
            className="mt-4 w-full"
            onClick={() => downloadPdf(endpoints.myEarningsPdf, "my-earnings.pdf")}
          >
            Download PDF
          </Button>
        </div>
      </div>
    </div>
  );
}