import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { settingsApi } from "../../api/endpoints";
import { adminSettingsApi } from "../../api/admin";
import { ErrorBox, Field, inputClass } from "./adminUi";

const SettingsPage = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ insideDhakaCharge: "", outsideDhakaCharge: "", freeDeliveryAbove: "" });
  const [saved, setSaved] = useState(false);

  const { data, isPending, error } = useQuery({ queryKey: ["shipping-settings"], queryFn: settingsApi.shipping });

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
    <div className="max-w-xl space-y-4">
      <h1 className="text-2xl font-bold">Delivery charges</h1>
      <p className="text-sm text-slate-500">
        These charges are for normal product orders. We deliver them all over Bangladesh. Milk subscriptions use the
        Subscription zones instead.
      </p>

      <ErrorBox error={error || save.error} />

      {isPending ? (
        <p className="text-slate-500">Loading...</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save.mutate();
          }}
          className="space-y-4 rounded-xl border bg-white p-5"
        >
          <Field label="Inside Dhaka (৳)" hint="District: Dhaka">
            <input type="number" min="0" name="insideDhakaCharge" value={form.insideDhakaCharge} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Outside Dhaka (৳)" hint="All other districts">
            <input type="number" min="0" name="outsideDhakaCharge" value={form.outsideDhakaCharge} onChange={onChange} className={inputClass} />
          </Field>
          <Field label="Free delivery above (৳)" hint="0 = delivery is never free">
            <input type="number" min="0" name="freeDeliveryAbove" value={form.freeDeliveryAbove} onChange={onChange} className={inputClass} />
          </Field>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={save.isPending}
              className="rounded-lg bg-green-700 px-6 py-2.5 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
            >
              {save.isPending ? "Saving..." : "Save"}
            </button>
            {saved && <span className="text-sm text-green-700">Saved</span>}
          </div>
        </form>
      )}
    </div>
  );
};

export default SettingsPage;