"use client";

export default function Button({
  children,
  outline = false,
  type = "button",
  className = "",
  disabled = false,
  onClick,
}) {
  const base =
    "inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  const style = outline
    ? "border border-slate-200 bg-white text-slate-700 hover:border-brand hover:text-brand"
    : "bg-brand text-white hover:bg-brand-dark shadow-sm";

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${style} ${className}`}
    >
      {children}
    </button>
  );
}