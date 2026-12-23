"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { usePost } from "@/hooks/useApi";
import { endpoints } from "@/lib/endpoints";
import { useAuth } from "@/components/providers/AuthProvider";
import Button from "@/components/shared/Button";

export default function LoginForm() {
  const router = useRouter();
  const { login } = useAuth();
  const [mode, setMode] = useState("password");
  const [otpSent, setOtpSent] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
      phone: "",
      code: "",
    },
  });

  const loginMutation = usePost(endpoints.login);
  const otpRequestMutation = usePost(endpoints.otpRequest);
  const otpVerifyMutation = usePost(endpoints.otpVerify);

  const saveSessionAndRedirect = (res) => {
    login(res);
    router.replace("/");
    router.refresh();
  };

  const onPasswordLogin = (values) => {
    loginMutation.mutate(
      {
        email: values.email.trim(),
        password: values.password,
      },
      {
        onSuccess: saveSessionAndRedirect,
      },
    );
  };

  const handleRequestOtp = () => {
    const phone = (getValues("phone") || "").trim();
    if (!phone) return;
    otpRequestMutation.mutate(
      { phone },
      {
        onSuccess: () => setOtpSent(true),
      },
    );
  };

  const onOtpVerify = (values) => {
    otpVerifyMutation.mutate(
      {
        phone: values.phone.trim(),
        code: values.code.trim(),
      },
      {
        onSuccess: saveSessionAndRedirect,
      },
    );
  };

  return (
    <div className="mx-auto my-10 max-w-md rounded-3xl border border-brand-light bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-extrabold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">Sign in to manage bookings and hosting.</p>

      <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => setMode("password")}
          className={`rounded-xl py-2 text-xs font-semibold cursor-pointer ${
            mode === "password" ? "bg-white text-brand shadow-sm" : "text-slate-600"
          }`}
        >
          Email &amp; Password
        </button>
        <button
          type="button"
          onClick={() => setMode("otp")}
          className={`rounded-xl py-2 text-xs font-semibold cursor-pointer ${
            mode === "otp" ? "bg-white text-brand shadow-sm" : "text-slate-600"
          }`}
        >
          Phone OTP
        </button>
      </div>

      {mode === "password" ? (
        <form onSubmit={handleSubmit(onPasswordLogin)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
            <input
              type="email"
              {...register("email", { required: "Email is required" })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              placeholder="user@example.com"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
            <input
              type="password"
              {...register("password", { required: "Password is required" })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              placeholder="••••••••"
            />
            {errors.password && (
              <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
            )}
          </div>

          {loginMutation.isError && (
            <p className="text-xs text-red-600">
              {loginMutation.error?.response?.data?.message || "Invalid credentials"}
            </p>
          )}

          <Button type="submit" disabled={loginMutation.isPending} className="w-full py-2.5">
            {loginMutation.isPending ? "Signing in..." : "Login"}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleSubmit(onOtpVerify)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Bangladeshi Mobile Number
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                {...register("phone", {
                  required: "Phone number is required",
                  pattern: {
                    value: /^(?:\+?88)?01[3-9]\d{8}$/,
                    message: "Enter a valid Bangladeshi mobile number",
                  },
                })}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
                placeholder="017XXXXXXXX"
              />
              <Button
                type="button"
                outline
                onClick={handleRequestOtp}
                disabled={otpRequestMutation.isPending}
                className="shrink-0"
              >
                {otpRequestMutation.isPending ? "Sending..." : "Send OTP"}
              </Button>
            </div>
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
          </div>

          {otpSent && (
            <p className="text-xs font-medium text-emerald-600">
              OTP sent to your phone number.
            </p>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">OTP Code</label>
            <input
              type="text"
              {...register("code", {
                required: "OTP code is required",
                minLength: { value: 4, message: "Enter valid OTP" },
              })}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-brand"
              placeholder="761610"
            />
            {errors.code && <p className="mt-1 text-xs text-red-600">{errors.code.message}</p>}
          </div>

          {(otpRequestMutation.isError || otpVerifyMutation.isError) && (
            <p className="text-xs text-red-600">
              {otpVerifyMutation.error?.response?.data?.errors?.phone?.[0] ||
                otpRequestMutation.error?.response?.data?.errors?.phone?.[0] ||
                otpVerifyMutation.error?.response?.data?.message ||
                otpRequestMutation.error?.response?.data?.message ||
                "OTP verification failed"}
            </p>
          )}

          <Button type="submit" disabled={otpVerifyMutation.isPending} className="w-full py-2.5">
            {otpVerifyMutation.isPending ? "Verifying..." : "Verify & Login"}
          </Button>
        </form>
      )}

      <p className="mt-5 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-brand hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}