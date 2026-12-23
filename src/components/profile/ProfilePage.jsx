"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useGet, usePatch, usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";
import Status from "@/components/shared/Status";

export default function ProfilePage() {
  const { user, updateUserState, isLoading: authLoading } = useAuth();
  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      avatarUrl: user?.avatarUrl || "",
    },
  });

  const { data: profileData, isLoading: profileLoading, error: profileError } = useGet(
    "profile",
    endpoints.usersMeProfile
  );

  const updateProfileMutation = usePatch(["profile", "usersMe"]);
  const nidMutation = usePost(endpoints.nidVerification);

  const onSubmit = (values) => {
    updateProfileMutation.mutate(
      { url: endpoints.updateProfile, body: values },
      {
        onSuccess: (res) => {
          const updatedUser = res?.data?.user || res?.data || res;
          if (updatedUser) updateUserState(updatedUser);
        },
      }
    );
  };

  const handleNidSubmit = (values) => {
    nidMutation.mutate(values, {
      onSuccess: () => updateUserState({ ...user, nidVerified: true }),
    });
  };

  if (authLoading) {
    return <Status loading={true} />;
  }

  if (!user) {
    return (
      <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm text-center">
        <p className="text-slate-600">Please login to view your profile.</p>
        <Button className="mt-4" asChild>
          <a href="/login">Login</a>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.firstName} className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-soft text-2xl font-bold text-brand">
              {user.firstName?.charAt(0).toUpperCase() || "U"}
            </div>
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            {user.phone && <p className="text-sm text-slate-500">{user.phone}</p>}
            {user.nidVerified && (
              <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                NID Verified
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-brand-light bg-white p-6 shadow-sm">
        <h3 className="font-bold text-slate-900">Edit Profile</h3>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">First Name</label>
              <input
                {...register("firstName", { required: "First name is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
              {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Last Name</label>
              <input
                {...register("lastName", { required: "Last name is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
              {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName.message}</p>}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Phone</label>
            <input
              type="tel"
              {...register("phone")}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              placeholder="017XXXXXXXX"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Avatar URL</label>
            <input
              type="url"
              {...register("avatarUrl")}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              placeholder="https://example.com/avatar.jpg"
            />
          </div>

          {updateProfileMutation.isError && (
            <p className="text-xs text-red-600">
              {updateProfileMutation.error?.response?.data?.message || "Failed to update profile."}
            </p>
          )}

          <Button type="submit" disabled={updateProfileMutation.isPending} className="w-full py-2.5">
            {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>

      {!user.nidVerified && (
        <div className="rounded-3xl border border-brand-light bg-brand-soft p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">NID Verification</h3>
          <p className="mt-1 text-sm text-slate-600">
            Verify your National ID to unlock host features and increase trust.
          </p>
          <form onSubmit={handleSubmit(handleNidSubmit)} className="mt-4 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">NID Number</label>
              <input
                type="text"
                {...register("nidNumber", { required: "NID number is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
                placeholder="1234567890123"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Front Image URL</label>
              <input
                type="url"
                {...register("nidFrontUrl", { required: "Front image is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Back Image URL</label>
              <input
                type="url"
                {...register("nidBackUrl", { required: "Back image is required" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand"
              />
            </div>
            <Button type="submit" disabled={nidMutation.isPending} className="w-full py-2.5">
              {nidMutation.isPending ? "Submitting..." : "Submit for Verification"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}