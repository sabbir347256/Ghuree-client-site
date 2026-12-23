"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useGet, usePatch, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";

export default function HostProfile() {
  const { user, updateUserState, isLoading: authLoading } = useAuth();
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      businessName: "",
      businessAddress: "",
      businessPhone: "",
      nidNumber: "",
      bankAccountName: "",
      bankAccountNumber: "",
      bankName: "",
      bankBranch: "",
    },
  });

  const { data: profileData, isLoading: profileLoading, error: profileError } = useGet(
    "hostProfile",
    endpoints.hostProfile
  );

  const updateProfileMutation = usePatch(["hostProfile"]);
  const verificationMutation = usePost(endpoints.hostVerification);

  const onSubmit = (values) => {
    updateProfileMutation.mutate(
      { url: endpoints.hostProfileUpdate, body: values },
      {
        onSuccess: (res) => {
          const updatedUser = res?.data?.user || res?.data || res;
          if (updatedUser) updateUserState({ ...user, ...updatedUser });
        },
      }
    );
  };

  const onVerificationSubmit = (values) => {
    verificationMutation.mutate(values, {
      onSuccess: () => updateUserState({ ...user, hostVerified: true }),
    });
  };

  if (authLoading) {
    return <Status loading={true} />;
  }

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm text-center">
        <p className="text-slate-600">Please login to access host profile.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  const profile = profileData?.data?.host || profileData?.data || profileData;
  const hostProfile = profile?.hostProfile || profile?.profile || {};

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">Host Profile</h1>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-2xl font-bold text-brand">
            H
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Host Account</h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            {hostProfile.isVerified && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Verified Host
              </span>
            )}
            {!hostProfile.isVerified && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Pending Verification
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Business Information</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Business Name</label>
              <input
                {...register("businessName")}
                defaultValue={hostProfile.businessName || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Business Phone</label>
              <input
                type="tel"
                {...register("businessPhone")}
                defaultValue={hostProfile.businessPhone || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Business Address</label>
            <textarea
              {...register("businessAddress")}
              defaultValue={hostProfile.businessAddress || ""}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </div>

          {updateProfileMutation.isError && (
            <p className="text-xs text-red-600">
              {updateProfileMutation.error?.response?.data?.message || "Failed to update profile."}
            </p>
          )}

          <Button type="submit" disabled={updateProfileMutation.isPending} className="w-full py-2.5">
            {updateProfileMutation.isPending ? "Saving..." : "Save Business Info"}
          </Button>
        </form>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Payout Method</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Account Name</label>
              <input
                {...register("bankAccountName")}
                defaultValue={hostProfile.bankAccountName || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Bank Name</label>
              <input
                {...register("bankName")}
                defaultValue={hostProfile.bankName || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Account Number</label>
              <input
                type="text"
                {...register("bankAccountNumber")}
                defaultValue={hostProfile.bankAccountNumber || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Branch</label>
              <input
                {...register("bankBranch")}
                defaultValue={hostProfile.bankBranch || ""}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
          </div>

          <Button type="submit" disabled={updateProfileMutation.isPending} className="w-full py-2.5">
            {updateProfileMutation.isPending ? "Saving..." : "Save Payout Method"}
          </Button>
        </form>
      </div>

      {!hostProfile.isVerified && (
        <div className="rounded-3xl border border-brand-light bg-brand-soft p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Host Verification</h3>
          <p className="mt-1 text-sm text-slate-600">
            Submit documents to become a verified host.
          </p>
          <form onSubmit={handleSubmit(onVerificationSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">NID Number</label>
              <input
                type="text"
                {...register("nidNumber", { required: "NID number is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">NID Front Image URL</label>
              <input
                type="url"
                {...register("nidFrontUrl", { required: "Front image is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">NID Back Image URL</label>
              <input
                type="url"
                {...register("nidBackUrl", { required: "Back image is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <Button type="submit" disabled={verificationMutation.isPending} className="w-full py-2.5">
              {verificationMutation.isPending ? "Submitting..." : "Submit for Verification"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}