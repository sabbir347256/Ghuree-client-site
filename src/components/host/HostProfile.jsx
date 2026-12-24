"use client";

import { useForm } from "react-hook-form";
import { useGet, usePatch, usePost, usePut } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";

export default function HostProfile() {
  const { user, updateUserState, isLoading: authLoading } = useAuth();

  const { data: profileData, isLoading: profileLoading } = useGet(
    "hostProfile",
    endpoints.hostProfile,
  );

  const profileForm = useForm({ defaultValues: { languages: "", bio: "" } });
  const payoutForm = useForm({
    defaultValues: { method: "BKASH", accountNumber: "", accountName: "" },
  });
  const verifyForm = useForm({
    defaultValues: {
      nidFrontKey: "",
      nidBackKey: "",
      tradeLicenseKey: "",
      propertyPhotoKeys: "",
    },
  });

  const updateProfileMutation = usePatch(["hostProfile"]);
  const payoutMethodMutation = usePut(["hostProfile"]);
  const verificationMutation = usePost(endpoints.hostVerification, [
    "hostProfile",
  ]);

  const onProfileSubmit = (values) => {
    const languages = values.languages
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    updateProfileMutation.mutate(
      { url: "/api/v1/host/profile", body: { languages, bio: values.bio } },
      {
        onSuccess: (res) => {
          const updatedUser = res?.data?.user || res?.data || res;
          if (updatedUser) updateUserState({ ...user, ...updatedUser });
        },
      },
    );
  };

  const onPayoutSubmit = (values) => {
    payoutMethodMutation.mutate({
      url: "/api/v1/host/payout-method",
      body: values,
    });
  };

  const onVerificationSubmit = (values) => {
    const propertyPhotoKeys = values.propertyPhotoKeys
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    verificationMutation.mutate(
      {
        nidFrontKey: values.nidFrontKey,
        nidBackKey: values.nidBackKey,
        tradeLicenseKey: values.tradeLicenseKey,
        propertyPhotoKeys,
      },
      {
        onSuccess: () => updateUserState({ ...user, hostVerified: true }),
      },
    );
  };

  if (authLoading || profileLoading) {
    return <Status loading={true} />;
  }

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">Please login to access host profile.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  const profile = profileData?.data?.host || profileData?.data || profileData;
  const hostProfile = profile?.hostProfile || profile?.profile || profile || {};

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
            {hostProfile.isVerified ? (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Verified Host
              </span>
            ) : (
              <span className="mt-1 inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                Pending Verification
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Host Bio &amp; Languages</h3>
        <form
          onSubmit={profileForm.handleSubmit(onProfileSubmit)}
          className="mt-4 space-y-4"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Languages (comma separated)
            </label>
            <input
              {...profileForm.register("languages")}
              defaultValue={
                Array.isArray(hostProfile.languages)
                  ? hostProfile.languages.join(", ")
                  : ""
              }
              placeholder="English, Bengali"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Bio
            </label>
            <textarea
              {...profileForm.register("bio")}
              defaultValue={hostProfile.bio || ""}
              rows={3}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </div>
          <Button
            type="submit"
            disabled={updateProfileMutation.isPending}
            className="w-full py-2.5"
          >
            {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Payout Method</h3>
        <form
          onSubmit={payoutForm.handleSubmit(onPayoutSubmit)}
          className="mt-4 space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Method
              </label>
              <select
                {...payoutForm.register("method")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              >
                <option value="BKASH">BKASH</option>
                <option value="NAGAD">NAGAD</option>
                <option value="ROCKET">ROCKET</option>
                <option value="BANK">BANK</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Account Number
              </label>
              <input
                type="text"
                {...payoutForm.register("accountNumber", { required: true })}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Account Name
              </label>
              <input
                type="text"
                {...payoutForm.register("accountName", { required: true })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={payoutMethodMutation.isPending}
            className="w-full py-2.5"
          >
            {payoutMethodMutation.isPending
              ? "Saving..."
              : "Save Payout Method"}
          </Button>
        </form>
      </div>

      {!hostProfile.isVerified && (
        <div className="rounded-3xl border border-brand-light bg-brand-soft p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">Host Verification</h3>
          <form
            onSubmit={verifyForm.handleSubmit(onVerificationSubmit)}
            className="mt-4 space-y-4"
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                NID Front Key
              </label>
              <input
                type="text"
                {...verifyForm.register("nidFrontKey", { required: true })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                NID Back Key
              </label>
              <input
                type="text"
                {...verifyForm.register("nidBackKey", { required: true })}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Trade License Key
              </label>
              <input
                type="text"
                {...verifyForm.register("tradeLicenseKey")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Property Photo Keys (comma separated)
              </label>
              <input
                type="text"
                {...verifyForm.register("propertyPhotoKeys")}
                placeholder="kyc/photo1.jpg, kyc/photo2.jpg"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <Button
              type="submit"
              disabled={verificationMutation.isPending}
              className="w-full py-2.5"
            >
              {verificationMutation.isPending
                ? "Submitting..."
                : "Submit for Verification"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
