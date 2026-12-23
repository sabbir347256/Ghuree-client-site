"use client";
import { useForm } from "react-hook-form";

export default function SearchBar({ onSearch }) {
  const { register, handleSubmit } = useForm({
    defaultValues: {
      search: "",
      checkIn: "",
      checkOut: "",
      guests: 2,
    },
  });

  return (
    <form
      onSubmit={handleSubmit(onSearch)}
      className="grid gap-2 sm:grid-cols-[1.4fr_1fr_1fr_0.7fr_auto] items-center"
    >
      <input
        {...register("search")}
        type="text"
        placeholder="Where are you going?"
        className="w-full rounded-xl bg-transparent px-3 py-2.5 text-sm text-slate-800 placeholder-slate-400 outline-none focus:bg-brand-soft/40"
      />
      <input
        {...register("checkIn")}
        type="date"
        className="w-full rounded-xl bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none focus:bg-brand-soft/40"
      />
      <input
        {...register("checkOut")}
        type="date"
        className="w-full rounded-xl bg-transparent px-3 py-2.5 text-sm text-slate-700 outline-none focus:bg-brand-soft/40"
      />
      <input
        {...register("guests")}
        type="number"
        min={1}
        placeholder="Guests"
        className="w-full rounded-xl bg-transparent px-3 py-2.5 text-sm text-slate-800 outline-none focus:bg-brand-soft/40"
      />
      <button
        type="submit"
        className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark cursor-pointer"
      >
        Search
      </button>
    </form>
  );
}