import { getErrorMessage } from "../../api/axios";

// Small shared pieces for the My account pages

export const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const tones = {
  green: "bg-emerald-100 text-emerald-800",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
  gray: "bg-slate-100 text-slate-600",
};

export const Pill = ({ tone = "gray", children }) => (
  <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>
);

export const ErrorText = ({ error }) =>
  error ? (
    <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
      {getErrorMessage(error)}
    </p>
  ) : null;

export const Empty = ({ children }) => (
  <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center text-slate-500">{children}</div>
);

export const btnPrimary =
  "rounded-lg bg-[#48AD3E] px-4 py-2 text-sm font-bold text-white hover:bg-[#3d9634] disabled:opacity-60";
export const btnOutline =
  "rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60";