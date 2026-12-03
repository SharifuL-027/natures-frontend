import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Truck,
  MapPin,
  Globe,
  Gift,
  Save,
  CheckCircle2,
  Info,
} from "lucide-react";
import { settingsApi } from "../../api/endpoints";
import { adminSettingsApi } from "../../api/admin";
import { ErrorBox, Field, inputClass } from "./adminUi";

const SettingsPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    insideDhakaCharge: "",
    outsideDhakaCharge: "",
    freeDeliveryAbove: "",
  });
  const [saved, setSaved] = useState(false);

  const { data, isPending, error } = useQuery({
    queryKey: ["shipping-settings"],
    queryFn: settingsApi.shipping,
  });

  useEffect(() => {
    if (!data) return;
    const s = data.shipping;
    setForm({
      insideDhakaCharge: String(s.insideDhakaCharge),
      outsideDhakaCharge: String(s.outsideDhakaCharge),
      freeDeliveryAbove: String(s.freeDeliveryAbove),
    });
  }, [data]);

  const save = useMutation({
    mutationFn: () =>
      adminSettingsApi.updateShipping({
        insideDhakaCharge: Number(form.insideDhakaCharge || 0),
        outsideDhakaCharge: Number(form.outsideDhakaCharge || 0),
        freeDeliveryAbove: Number(form.freeDeliveryAbove || 0),
      }),
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ["shipping-settings"] });
    },
  });

  const onChange = (e) => {
    setSaved(false);
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6">
      {/* ================= TOP PAGE HEADER ================= */}
      <div>
        <h2 className="text-lg font-bold text-[#495057]">Delivery Charges</h2>
        <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
          Configure standard shipping fees and free-delivery thresholds for regular store orders.
        </p>
      </div>

      {/* ================= VELZON LIVE PREVIEW KPI CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Card 1: Inside Dhaka */}
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Inside Dhaka
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              District: Dhaka
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                ৳{form.insideDhakaCharge || 0}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Standard metro delivery fee
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <MapPin className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 2: Outside Dhaka */}
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Outside Dhaka
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              Nationwide
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                ৳{form.outsideDhakaCharge || 0}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                All other districts across BD
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <Globe className="h-5 w-5" />
            </div>
          </div>
        </div>

        {/* Card 3: Free Delivery Threshold */}
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Free Delivery Above
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              {Number(form.freeDeliveryAbove) > 0 ? "Active" : "Disabled"}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {Number(form.freeDeliveryAbove) > 0
                  ? `৳${form.freeDeliveryAbove}`
                  : "Off"}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                {Number(form.freeDeliveryAbove) > 0
                  ? "Minimum order value for free shipping"
                  : "0 = delivery is never free"}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
              <Gift className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      <ErrorBox error={error || save.error} />

      {/* ================= SHIPPING CONFIGURATION FORM CARD ================= */}
      <div className="max-w-2xl overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#405189]/10 text-[#405189]">
            <Truck className="h-4 w-4" />
          </div>
          <h3 className="text-[15px] font-bold text-[#495057]">
            Shipping Rate Settings
          </h3>
        </div>

        {isPending ? (
          <div className="space-y-4 p-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-14 w-full animate-pulse rounded-lg bg-slate-100"
              />
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              save.mutate();
            }}
            className="space-y-5 p-5"
          >
            {/* Info Banner */}
            <div className="flex items-start gap-2.5 rounded-lg bg-[#405189]/6 px-4 py-3 text-xs text-slate-600 leading-relaxed">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#405189]" />
              <p>
                These charges apply to normal product orders delivered across Bangladesh. Monthly milk subscriptions use{" "}
                <b>Subscription zones</b> instead.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Inside Dhaka (৳)" hint="District: Dhaka">
                <input
                  type="number"
                  min="0"
                  name="insideDhakaCharge"
                  value={form.insideDhakaCharge}
                  onChange={onChange}
                  className={inputClass}
                />
              </Field>

              <Field label="Outside Dhaka (৳)" hint="All other districts">
                <input
                  type="number"
                  min="0"
                  name="outsideDhakaCharge"
                  value={form.outsideDhakaCharge}
                  onChange={onChange}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field
              label="Free delivery above (৳)"
              hint="Set 0 if delivery is never free"
            >
              <input
                type="number"
                min="0"
                name="freeDeliveryAbove"
                value={form.freeDeliveryAbove}
                onChange={onChange}
                className={inputClass}
              />
            </Field>

            <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
              <button
                type="submit"
                disabled={save.isPending}
                className="inline-flex items-center gap-2 rounded-md bg-[#0AB39C] px-6 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                <span>{save.isPending ? "Saving..." : "Save changes"}</span>
              </button>

              {saved && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#0AB39C]/12 px-3 py-1.5 text-xs font-bold text-[#0AB39C]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Saved successfully</span>
                </span>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;