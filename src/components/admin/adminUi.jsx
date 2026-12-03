import { getErrorMessage } from "../../api/axios";
import { X, AlertCircle } from "lucide-react";

// Velzon + Nature's Dairy স্টাইলের শেয়ার্ড অ্যাডমিন কম্পোনেন্টসমূহ

export const inputClass =
  "w-full rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#405189] focus:ring-2 focus:ring-[#405189]/15";

export const Field = ({ label, hint, error, children, className = "" }) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-[13px] font-semibold text-slate-700">
      {label}
    </span>
    {children}
    {hint && !error && (
      <span className="mt-1 block text-xs text-slate-400">{hint}</span>
    )}
    {error && (
      <span className="mt-1 block text-xs font-medium text-[#F06548]">
        {error}
      </span>
    )}
  </label>
);

// Velzon সফট ব্যাজ কালার প্যালেট
const tones = {
  green: "bg-[#0AB39C]/12 text-[#0AB39C] border border-[#0AB39C]/20",
  blue: "bg-[#405189]/12 text-[#405189] border border-[#405189]/20",
  gray: "bg-slate-100 text-slate-600 border border-slate-200/80",
  amber: "bg-[#F7B84B]/15 text-[#D99B26] border border-[#F7B84B]/25",
  red: "bg-[#F06548]/12 text-[#F06548] border border-[#F06548]/20",
};

export const Badge = ({ tone = "gray", children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${
      tones[tone] || tones.gray
    }`}
  >
    {children}
  </span>
);

// Shows the backend message plus any field-level errors: { errors: [{ field, message }] }
export const ErrorBox = ({ error }) => {
  if (!error) return null;
  const fieldErrors = error.response?.data?.errors || [];
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-lg border border-[#F06548]/30 bg-[#F06548]/8 px-4 py-3 text-sm text-[#D84A2F]"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F06548]" />
      <div>
        <p className="font-medium">{getErrorMessage(error)}</p>
        {fieldErrors.length > 0 && (
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs">
            {fieldErrors.map((e, i) => (
              <li key={i}>
                <span className="font-semibold">{e.field}:</span> {e.message}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export const Modal = ({ title, onClose, children, wide = false }) => (
  <div
    className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#101854]/45 backdrop-blur-[2px] p-4 transition-opacity"
    onMouseDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      className={`my-8 w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-2xl ${
        wide ? "max-w-3xl" : "max-w-lg"
      }`}
    >
      {/* Velzon স্টাইলের ক্লিন হেডার বার */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-[#F9FAFC] px-6 py-4">
        <h2 className="text-base font-bold text-[#1F2A8C]">{title}</h2>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="p-6">{children}</div>
    </div>
  </div>
);