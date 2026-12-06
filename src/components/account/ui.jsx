import { AlertCircle, Inbox } from "lucide-react";
import { getErrorMessage } from "../../api/axios";

// Small shared pieces for the My account pages

export const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#48AD3E] focus:ring-4 focus:ring-[#48AD3E]/15";

const tones = {
  green: "bg-[#48AD3E]/12 text-[#33882b] ring-1 ring-[#48AD3E]/25",
  amber: "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80",
  red: "bg-red-50 text-red-700 ring-1 ring-red-200/80",
  gray: "bg-[#F7F4EB] text-[#1F2A8C]/80 ring-1 ring-slate-200/80",
};

const dots = {
  green: "bg-[#48AD3E]",
  amber: "bg-amber-500",
  red: "bg-red-500",
  gray: "bg-slate-400",
};

export const Pill = ({ tone = "gray", children }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
      tones[tone] || tones.gray
    }`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${dots[tone] || dots.gray}`} />
    <span>{children}</span>
  </span>
);

export const ErrorText = ({ error }) =>
  error ? (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-2xl border border-red-200/90 bg-red-50/90 px-4 py-3 text-xs sm:text-sm font-medium text-red-700"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
      <span>{getErrorMessage(error)}</span>
    </div>
  ) : null;

export const Empty = ({ children }) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#48AD3E]/35 bg-[#F7F4EB]/45 px-6 py-10 text-center">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#48AD3E] shadow-2xs ring-1 ring-emerald-100">
      <Inbox className="h-6 w-6 stroke-[2]" />
    </div>
    <div className="text-sm sm:text-[15px] font-medium text-slate-600">
      {children}
    </div>
  </div>
);

export const btnPrimary =
  "inline-flex items-center justify-center gap-1.5 rounded-full bg-[#48AD3E] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/25 transition-all duration-200 hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";

export const btnOutline =
  "inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-[#1F2A8C] transition-all duration-200 hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer";