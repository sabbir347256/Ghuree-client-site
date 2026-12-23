"use client";
import { useForm } from "react-hook-form";
import { useGet, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";
import { useAuth } from "@/components/providers/AuthProvider";

export default function WalletPage() {
  const { user, isLoading: authLoading } = useAuth();

  const { data, isLoading, error } = useGet("wallet", endpoints.wallet);
  const withdrawMutation = usePost(endpoints.walletWithdraw);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { amount: "", method: "bank" },
  });

  const onWithdraw = (values) => {
    withdrawMutation.mutate({ amount: Number(values.amount), method: values.method });
  };

  if (authLoading) return <Status loading={true} />;

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm text-center">
        <p className="text-slate-600">Please login to view your wallet.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  const wallet = data?.data?.wallet || data?.data || data?.wallet || { balance: 0, pending: 0 };

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-extrabold text-slate-900">My Wallet</h1>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl bg-brand-soft p-4">
            <p className="text-xs font-medium text-brand-dark">Available Balance</p>
            <p className="mt-1 text-2xl font-extrabold text-brand">
              BDT {Number(wallet.balance || 0).toLocaleString()}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="text-xs font-medium text-amber-700">Pending</p>
            <p className="mt-1 text-2xl font-extrabold text-amber-600">
              BDT {Number(wallet.pending || 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Withdraw Funds</h3>
        <form onSubmit={handleSubmit(onWithdraw)} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Amount (BDT)</label>
            <input
              type="number"
              min={100}
              max={wallet.balance}
              {...register("amount", { required: "Amount is required", min: { value: 100, message: "Minimum 100 BDT" } })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
            {errors.amount && <p className="mt-1 text-xs text-red-600">{errors.amount.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Withdrawal Method</label>
            <select
              {...register("method", { required: true })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            >
              <option value="bank">Bank Transfer</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
            </select>
          </div>

          {withdrawMutation.isError && (
            <p className="text-xs text-red-600">
              {withdrawMutation.error?.response?.data?.message || "Withdrawal failed."}
            </p>
          )}
          {withdrawMutation.isSuccess && (
            <p className="text-xs font-semibold text-emerald-600">Withdrawal request submitted.</p>
          )}

          <Button type="submit" disabled={withdrawMutation.isPending || wallet.balance < 100} className="w-full py-2.5">
            {withdrawMutation.isPending ? "Processing..." : "Request Withdrawal"}
          </Button>

          {wallet.balance < 100 && (
            <p className="text-center text-xs text-slate-500">Minimum withdrawal amount is 100 BDT</p>
          )}
        </form>
      </div>

      <div className="rounded-3xl border border-brand-light bg-brand-soft p-6 shadow-sm text-sm text-slate-600">
        <p className="font-semibold text-slate-900">Notes:</p>
        <ul className="mt-2 space-y-1 list-disc list-inside">
          <li>Withdrawals are processed within 1-2 business days</li>
          <li>Minimum withdrawal: 100 BDT</li>
          <li>Bank transfers may incur a small fee</li>
          <li>Pending amounts are from recent bookings</li>
        </ul>
      </div>
    </div>
  );
}