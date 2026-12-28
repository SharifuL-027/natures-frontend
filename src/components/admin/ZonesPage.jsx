import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  MapPin,
  CheckCircle2,
  Truck,
  Plus,
  Pencil,
  Trash2,
  Clock,
  Save,
  Info,
} from "lucide-react";
import { adminZoneApi } from "../../api/admin";
import { Badge, ErrorBox, Field, Modal, inputClass } from "../admin/adminUi";

// "mid_day" is the key stored in the database (label() shows it as "Mid day")
const SLOT_DEFAULTS = {
  mid_day: { enabled: true, window: "12:00 PM - 2:00 PM", cutoffTime: "22:00" },
  evening: { enabled: false, window: "5:00 PM - 7:00 PM", cutoffTime: "14:00" },
};

const emptyForm = {
  name: "",
  city: "Dhaka",
  areas: "",
  deliveryCharge: "0",
  freeDeliveryAbove: "0",
  subscriptionDeliveryCharge: "0",
  slots: {
    mid_day: { ...SLOT_DEFAULTS.mid_day },
    evening: { ...SLOT_DEFAULTS.evening },
  },
  isActive: true,
};

const slotToForm = (slot, name) => ({
  enabled: slot?.enabled ?? SLOT_DEFAULTS[name].enabled,
  window: slot?.window ?? SLOT_DEFAULTS[name].window,
  cutoffTime: slot?.cutoffTime ?? SLOT_DEFAULTS[name].cutoffTime,
});

const toForm = (z) => ({
  name: z.name,
  city: z.city || "",
  areas: (z.areas || []).join("\n"),
  deliveryCharge: String(z.deliveryCharge ?? 0),
  freeDeliveryAbove: String(z.freeDeliveryAbove ?? 0),
  subscriptionDeliveryCharge: String(z.subscriptionDeliveryCharge ?? 0),
  slots: {
    mid_day: slotToForm(z.slots?.mid_day, "mid_day"),
    evening: slotToForm(z.slots?.evening, "evening"),
  },
  isActive: z.isActive !== false,
});

const slotPayload = (s) => ({
  enabled: s.enabled,
  ...(s.window.trim() && { window: s.window.trim() }),
  ...(s.cutoffTime && { cutoffTime: s.cutoffTime }),
});

const toPayload = (f) => ({
  name: f.name.trim(),
  ...(f.city.trim() && { city: f.city.trim() }),
  areas: f.areas
    .split(/[\n,]/)
    .map((a) => a.trim())
    .filter(Boolean),
  deliveryCharge: Number(f.deliveryCharge || 0),
  freeDeliveryAbove: Number(f.freeDeliveryAbove || 0),
  subscriptionDeliveryCharge: Number(f.subscriptionDeliveryCharge || 0),
  slots: {
    mid_day: slotPayload(f.slots.mid_day),
    evening: slotPayload(f.slots.evening),
  },
  isActive: f.isActive,
});

const SlotFields = ({ title, value, onChange }) => (
  <div className="space-y-3 rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-4">
    <label className="flex items-center gap-2.5 text-sm font-bold text-[#495057] cursor-pointer">
      <input
        type="checkbox"
        checked={value.enabled}
        onChange={(e) => onChange({ enabled: e.target.checked })}
        className="h-4 w-4 rounded border-slate-300 text-[#0AB39C] focus:ring-[#0AB39C]"
      />
      <Clock className="h-4 w-4 text-[#405189]" />
      <span>{title} delivery</span>
    </label>

    {value.enabled && (
      <div className="grid gap-3 pt-1 sm:grid-cols-2">
        <Field label="Time window">
          <input
            value={value.window}
            onChange={(e) => onChange({ window: e.target.value })}
            placeholder="e.g. 12:00 PM - 2:00 PM"
            className={inputClass}
          />
        </Field>
        <Field
          label="Change cutoff"
          hint="Customers can skip or pause until this time on the day before"
        >
          <input
            type="time"
            value={value.cutoffTime}
            onChange={(e) => onChange({ cutoffTime: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>
    )}
  </div>
);

const ZoneForm = ({ zone, onClose }) => {
  const queryClient = useQueryClient();
  const isEdit = Boolean(zone?._id);
  const [form, setForm] = useState(isEdit ? toForm(zone) : emptyForm);

  const save = useMutation({
    mutationFn: (payload) =>
      isEdit
        ? adminZoneApi.update(zone._id, payload)
        : adminZoneApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "zones"] });
      onClose();
    },
  });

  const onText = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const setSlot = (name, patch) =>
    setForm({
      ...form,
      slots: { ...form.slots, [name]: { ...form.slots[name], ...patch } },
    });

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  return (
    <Modal title={isEdit ? "Edit Zone" : "Create New Zone"} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <ErrorBox error={save.error} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Zone name">
            <input
              name="name"
              value={form.name}
              onChange={onText}
              placeholder="e.g. Dhanmondi"
              className={inputClass}
              required
            />
          </Field>
          <Field label="City">
            <input
              name="city"
              value={form.city}
              onChange={onText}
              placeholder="Dhaka"
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          label="Areas in this zone"
          hint="One per line. Customers pick one of these at checkout. Leave empty to let them type any area."
        >
          <textarea
            name="areas"
            value={form.areas}
            onChange={onText}
            rows={3}
            placeholder={"Dhanmondi 27\nJigatola\nKalabagan"}
            className={inputClass}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Order delivery charge (৳)" hint="Normal product orders. 0 = free">
            <input
              type="number"
              min="0"
              name="deliveryCharge"
              value={form.deliveryCharge}
              onChange={onText}
              className={inputClass}
            />
          </Field>
          <Field label="Free delivery above (৳)" hint="Normal orders. 0 = never free">
            <input
              type="number"
              min="0"
              name="freeDeliveryAbove"
              value={form.freeDeliveryAbove}
              onChange={onText}
              className={inputClass}
            />
          </Field>
        </div>

        <Field
          label="Milk delivery charge per delivery (৳)"
          hint="Charged on each milk subscription delivery. 0 = free"
          className="max-w-xs"
        >
          <input
            type="number"
            min="0"
            name="subscriptionDeliveryCharge"
            value={form.subscriptionDeliveryCharge}
            onChange={onText}
            className={inputClass}
          />
        </Field>

        <div className="space-y-3">
          <SlotFields
            title="Mid day"
            value={form.slots.mid_day}
            onChange={(p) => setSlot("mid_day", p)}
          />
          <SlotFields
            title="Evening"
            value={form.slots.evening}
            onChange={(p) => setSlot("evening", p)}
          />
        </div>

        <label className="flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-[#F9FAFC] p-3.5 text-sm font-semibold text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 text-[#0AB39C] focus:ring-[#0AB39C]"
          />
          <span>Active (we deliver milk subscriptions here)</span>
        </label>

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={save.isPending}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0AB39C] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] disabled:opacity-60 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{save.isPending ? "Saving..." : "Save zone"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

const SLOT_TITLES = { mid_day: "Mid day", evening: "Evening" };

const slotSummary = (slots) =>
  ["mid_day", "evening"]
    .filter((s) => slots?.[s]?.enabled)
    .map((s) => `${SLOT_TITLES[s]} (cutoff ${slots[s].cutoffTime})`)
    .join(", ") || "-";

const ZonesPage = () => {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null = closed, {} = new zone, zone object = edit

  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "zones"],
    queryFn: adminZoneApi.list,
  });

  const remove = useMutation({
    mutationFn: (zone) => adminZoneApi.remove(zone._id),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["admin", "zones"] }),
  });

  const onDelete = (zone) => {
    if (window.confirm(`Delete the zone "${zone.name}"?`)) remove.mutate(zone);
  };

  const zones = data?.zones || [];
  const activeCount = zones.filter((z) => z.isActive).length;
  const totalAreas = zones.reduce((acc, z) => acc + (z.areas?.length || 0), 0);

  return (
    <div className="space-y-6">
      {/* ================= TOP HEADER & ADD ZONE ACTION ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#495057]">
            Delivery Zones
          </h2>
          <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
            Define where we deliver, the charge for normal orders, and the mid-day/evening windows and fees for milk subscriptions.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing({})}
          className="inline-flex items-center gap-2 rounded-md bg-[#0AB39C] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#099885] cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New zone</span>
        </button>
      </div>

      {/* ================= VELZON KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Configured Zones
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              Coverage
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {zones.length}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Total delivery regions
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <MapPin className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active Zones
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              Serviceable
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {activeCount}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Open for new subscriptions
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Covered Neighborhoods
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              Sub-areas
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {totalAreas}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Listed across all zones
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <Truck className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* Info Notice Banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-[#405189]/15 bg-white px-4 py-3.5 text-xs text-slate-600 shadow-[0_1px_2px_rgba(56,65,74,0.04)] leading-relaxed">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#405189]" />
        <p>
          Both normal orders and milk subscriptions are delivered only inside these zones. Customers cannot order outside an active zone.
          A zone with existing addresses or subscriptions cannot be deleted—switch it off instead.
        </p>
      </div>

      <ErrorBox error={error || remove.error} />

      {/* ================= MAIN ZONES TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-bold text-[#495057]">Zone Directory</h3>
          <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
            {zones.length} {zones.length === 1 ? "Zone" : "Zones"}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-170 text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Zone &amp; Areas</th>
                <th className="px-5 py-3.5">Charges</th>
                <th className="px-5 py-3.5">Delivery Slots</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isPending &&
                [0, 1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td colSpan="5" className="px-5 py-4">
                      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!isPending && !zones.length && (
                <tr>
                  <td
                    colSpan="5"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No zones configured yet. Add your first delivery area.
                  </td>
                </tr>
              )}

              {!isPending &&
                zones.map((z) => (
                  <tr
                    key={z._id}
                    className="transition-colors hover:bg-[#F3F6F9]/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
                          <MapPin className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-[#495057]">{z.name}</p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {z.city}
                            {z.areas?.length
                              ? ` · ${z.areas.length} area(s)`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      {z.subscriptionDeliveryCharge > 0 ? (
                        <span className="font-bold text-[#495057]">
                          ৳{z.subscriptionDeliveryCharge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-md bg-[#0AB39C]/12 px-2.5 py-0.5 text-xs font-bold text-[#0AB39C]">
                          Free
                        </span>
                      )}
                      <p className="mt-1 text-[11px] text-slate-400">
                        Orders: {z.deliveryCharge > 0 ? `৳${z.deliveryCharge}` : "Free"}
                        {z.freeDeliveryAbove > 0 ? ` · free above ৳${z.freeDeliveryAbove}` : ""}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#405189]/8 px-2.5 py-1 text-xs font-semibold text-[#405189]">
                        <Clock className="h-3.5 w-3.5" />
                        {slotSummary(z.slots)}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge tone={z.isActive ? "green" : "gray"}>
                        {z.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(z)}
                          className="inline-flex items-center gap-1 rounded-md bg-[#405189]/10 px-3 py-1.5 text-xs font-bold text-[#405189] transition hover:bg-[#405189] hover:text-white cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(z)}
                          disabled={remove.isPending}
                          className="inline-flex items-center gap-1 rounded-md bg-[#F06548]/10 px-3 py-1.5 text-xs font-bold text-[#F06548] transition hover:bg-[#F06548] hover:text-white disabled:opacity-50 cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing && <ZoneForm zone={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

export default ZonesPage;