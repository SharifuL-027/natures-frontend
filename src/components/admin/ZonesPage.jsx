import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminZoneApi } from "../../api/admin";
import { Badge, ErrorBox, Field, Modal, inputClass } from "../admin/adminUi";

const SLOT_DEFAULTS = {
  morning: { enabled: true, window: "6:00 AM - 8:00 AM", cutoffTime: "22:00" },
  evening: { enabled: false, window: "5:00 PM - 7:00 PM", cutoffTime: "14:00" },
};

const emptyForm = {
  name: "",
  city: "Dhaka",
  areas: "",
  deliveryCharge: "0",
  freeDeliveryAbove: "0",
  subscriptionDeliveryCharge: "0",
  slots: { morning: { ...SLOT_DEFAULTS.morning }, evening: { ...SLOT_DEFAULTS.evening } },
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
  slots: { morning: slotToForm(z.slots?.morning, "morning"), evening: slotToForm(z.slots?.evening, "evening") },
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
  areas: f.areas.split(/[\n,]/).map((a) => a.trim()).filter(Boolean),
  deliveryCharge: Number(f.deliveryCharge || 0),
  freeDeliveryAbove: Number(f.freeDeliveryAbove || 0),
  subscriptionDeliveryCharge: Number(f.subscriptionDeliveryCharge || 0),
  slots: { morning: slotPayload(f.slots.morning), evening: slotPayload(f.slots.evening) },
  isActive: f.isActive,
});

const SlotFields = ({ title, value, onChange }) => (
  <div className="space-y-3 rounded-lg border p-3">
    <label className="flex items-center gap-2 text-sm font-medium">
      <input type="checkbox" checked={value.enabled} onChange={(e) => onChange({ enabled: e.target.checked })} />
      {title} delivery
    </label>
    {value.enabled && (
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Time window">
          <input value={value.window} onChange={(e) => onChange({ window: e.target.value })} className={inputClass} />
        </Field>
        <Field label="Change cutoff" hint="Customers can skip or pause until this time on the day before">
          <input type="time" value={value.cutoffTime} onChange={(e) => onChange({ cutoffTime: e.target.value })} className={inputClass} />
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
    mutationFn: (payload) => (isEdit ? adminZoneApi.update(zone._id, payload) : adminZoneApi.create(payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "zones"] });
      onClose();
    },
  });

  const onText = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const setSlot = (name, patch) =>
    setForm({ ...form, slots: { ...form.slots, [name]: { ...form.slots[name], ...patch } } });

  const onSubmit = (e) => {
    e.preventDefault();
    save.mutate(toPayload(form));
  };

  return (
    <Modal title={isEdit ? "Edit zone" : "New zone"} onClose={onClose} wide>
      <form onSubmit={onSubmit} className="space-y-4">
        <ErrorBox error={save.error} />

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Zone name">
            <input name="name" value={form.name} onChange={onText} placeholder="Dhanmondi" className={inputClass} required />
          </Field>
          <Field label="City">
            <input name="city" value={form.city} onChange={onText} className={inputClass} />
          </Field>
        </div>

        <Field label="Areas in this zone" hint="One per line. Customers can check these names for delivery.">
          <textarea name="areas" value={form.areas} onChange={onText} rows={3} className={inputClass} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Delivery charge (৳)" hint="Normal orders">
            <input type="number" min="0" name="deliveryCharge" value={form.deliveryCharge} onChange={onText} className={inputClass} />
          </Field>
          <Field label="Free delivery above (৳)" hint="0 = never free">
            <input type="number" min="0" name="freeDeliveryAbove" value={form.freeDeliveryAbove} onChange={onText} className={inputClass} />
          </Field>
          <Field label="Subscription charge (৳)" hint="Per delivery, 0 = free">
            <input type="number" min="0" name="subscriptionDeliveryCharge" value={form.subscriptionDeliveryCharge} onChange={onText} className={inputClass} />
          </Field>
        </div>

        <SlotFields title="Morning" value={form.slots.morning} onChange={(p) => setSlot("morning", p)} />
        <SlotFields title="Evening" value={form.slots.evening} onChange={(p) => setSlot("evening", p)} />

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Active (we deliver here)
        </label>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-medium">
            Cancel
          </button>
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-60"
          >
            {save.isPending ? "Saving..." : "Save zone"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

const slotSummary = (slots) =>
  ["morning", "evening"]
    .filter((s) => slots?.[s]?.enabled)
    .map((s) => `${s[0].toUpperCase()}${s.slice(1)} (cutoff ${slots[s].cutoffTime})`)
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "zones"] }),
  });

  const onDelete = (zone) => {
    if (window.confirm(`Delete the zone "${zone.name}"?`)) remove.mutate(zone);
  };

  const zones = data?.zones || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Delivery zones</h1>
        <button
          type="button"
          onClick={() => setEditing({})}
          className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800"
        >
          + New zone
        </button>
      </div>

      <p className="text-sm text-slate-500">
        Customers pick a zone when they add an address. A zone with addresses or subscriptions cannot be deleted: switch it
        off instead.
      </p>

      <ErrorBox error={error || remove.error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Delivery charge</th>
              <th className="px-4 py-3">Free above</th>
              <th className="px-4 py-3">Subscription</th>
              <th className="px-4 py-3">Slots</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                  Loading...
                </td>
              </tr>
            )}
            {!isPending && !zones.length && (
              <tr>
                <td colSpan="7" className="px-4 py-8 text-center text-slate-500">
                  No zones yet. Add your first delivery area.
                </td>
              </tr>
            )}
            {zones.map((z) => (
              <tr key={z._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{z.name}</p>
                  <p className="text-xs text-slate-500">{z.city}</p>
                </td>
                <td className="px-4 py-3">৳{z.deliveryCharge}</td>
                <td className="px-4 py-3">{z.freeDeliveryAbove > 0 ? `৳${z.freeDeliveryAbove}` : "-"}</td>
                <td className="px-4 py-3">{z.subscriptionDeliveryCharge > 0 ? `৳${z.subscriptionDeliveryCharge} / delivery` : "Free"}</td>
                <td className="px-4 py-3">{slotSummary(z.slots)}</td>
                <td className="px-4 py-3">
                  <Badge tone={z.isActive ? "green" : "gray"}>{z.isActive ? "Active" : "Inactive"}</Badge>
                </td>
                <td className="space-x-3 px-4 py-3 text-right">
                  <button type="button" onClick={() => setEditing(z)} className="font-medium text-green-700 hover:underline">
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(z)}
                    disabled={remove.isPending}
                    className="font-medium text-red-600 hover:underline disabled:opacity-50"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && <ZoneForm zone={editing} onClose={() => setEditing(null)} />}
    </div>
  );
};

export default ZonesPage;