import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { zoneApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const zoneIdOf = (a) => a?.zone?._id || a?.zone || "";

/**
 * Subscription delivery address (needs a zone). Used on the Subscribe page and in My account.
 * onSubmit gets the body for the API. `initial` is an existing address when editing.
 */
const AddressForm = ({ initial, onSubmit, onCancel, saving, error, defaultName = "", defaultPhone = "" }) => {
  const [form, setForm] = useState({
    label: initial?.label || "home",
    fullName: initial?.fullName || defaultName,
    phone: initial?.phone || defaultPhone,
    zone: zoneIdOf(initial),
    area: initial?.area || "",
    addressLine: initial?.addressLine || "",
    landmark: initial?.landmark || "",
    isDefault: initial?.isDefault || false,
  });
  const [formError, setFormError] = useState("");

  const zones = useQuery({ queryKey: ["zones"], queryFn: zoneApi.list });
  const zoneList = zones.data?.zones || [];
  const selectedZone = zoneList.find((z) => z._id === form.zone);
  const fieldErrors = getFieldErrors(error || {});

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const Err = ({ name }) => (fieldErrors[name] ? <p className="mt-1 text-xs text-red-600">{fieldErrors[name]}</p> : null);

  const submit = (e) => {
    e.preventDefault();
    if (!form.zone) {
      setFormError("Please select your delivery zone");
      return;
    }
    setFormError("");
    onSubmit({
      label: form.label,
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      zone: form.zone,
      ...(form.area.trim() && { area: form.area.trim() }),
      addressLine: form.addressLine.trim(),
      ...(form.landmark.trim() && { landmark: form.landmark.trim() }),
      isDefault: form.isDefault,
    });
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {(formError || error) && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {formError || getErrorMessage(error)}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
          <input name="fullName" value={form.fullName} onChange={onChange} className={inputClass} required />
          <Err name="fullName" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Phone number</label>
          <input name="phone" type="tel" inputMode="numeric" placeholder="01XXXXXXXXX" value={form.phone} onChange={onChange} className={inputClass} required />
          <Err name="phone" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Delivery zone</label>
          <select name="zone" value={form.zone} onChange={onChange} className={inputClass} required>
            <option value="">Select your zone</option>
            {zoneList.map((z) => (
              <option key={z._id} value={z._id}>
                {z.name}
                {z.city ? `, ${z.city}` : ""}
              </option>
            ))}
          </select>
          {zones.data && zoneList.length === 0 && (
            <p className="mt-1 text-xs text-red-600">Milk delivery is not available anywhere yet.</p>
          )}
          <Err name="zone" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Area <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input name="area" list="zone-areas" value={form.area} onChange={onChange} className={inputClass} />
          <datalist id="zone-areas">
            {(selectedZone?.areas || []).map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">Full address</label>
        <textarea name="addressLine" rows={2} placeholder="House, road, block" value={form.addressLine} onChange={onChange} className={inputClass} required />
        <Err name="addressLine" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Landmark <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <input name="landmark" value={form.landmark} onChange={onChange} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Label</label>
          <select name="label" value={form.label} onChange={onChange} className={inputClass}>
            <option value="home">Home</option>
            <option value="office">Office</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => setForm({ ...form, isDefault: e.target.checked })} className="accent-[#48AD3E]" />
        Make this my default address
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-[#48AD3E] px-6 py-2.5 font-bold text-white hover:bg-[#3d9634] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save address"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-lg border border-slate-300 px-6 py-2.5 font-medium text-slate-700">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default AddressForm;