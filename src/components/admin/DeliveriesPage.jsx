import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminSubscriptionApi, adminZoneApi } from "../../api/admin";
import { Badge, ErrorBox, Field, inputClass } from "./adminUi";
import { dhakaDate, label } from "./format";

const DeliveriesPage = () => {
  const [date, setDate] = useState(dhakaDate(1)); // tomorrow by default
  const [zone, setZone] = useState("");
  const [slot, setSlot] = useState("");

  const zones = useQuery({ queryKey: ["admin", "zones"], queryFn: adminZoneApi.list });

  const params = { date, ...(zone && { zone }), ...(slot && { slot }) };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "deliveries", params],
    queryFn: () => adminSubscriptionApi.deliveries(params),
    enabled: Boolean(date),
  });

  const deliveries = data?.deliveries || [];
  const unpaid = data?.unpaid || [];
  const totals = Object.entries(data?.totals || {});

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <h1 className="text-2xl font-bold">Delivery list</h1>
        <button type="button" onClick={() => window.print()} className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-white">
          Print
        </button>
      </div>

      <div className="flex flex-wrap gap-3 print:hidden">
        <Field label="Date" className="w-44">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
        </Field>
        <Field label="Zone" className="w-48">
          <select value={zone} onChange={(e) => setZone(e.target.value)} className={inputClass}>
            <option value="">All zones</option>
            {(zones.data?.zones || []).map((z) => (
              <option key={z._id} value={z._id}>
                {z.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Slot" className="w-40">
          <select value={slot} onChange={(e) => setSlot(e.target.value)} className={inputClass}>
            <option value="">All slots</option>
            <option value="morning">Morning</option>
            <option value="evening">Evening</option>
          </select>
        </Field>
      </div>

      <ErrorBox error={error} />

      {isPending && <p className="text-slate-500">Loading...</p>}

      {data && (
        <>
          <p className="hidden text-lg font-semibold print:block">Deliveries for {data.date}</p>

          <div className="rounded-xl border bg-white p-4">
            <p className="font-semibold">
              {data.count} deliveries on {data.date}
            </p>
            {totals.length > 0 && (
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {totals.map(([name, qty]) => (
                  <li key={name} className="rounded-full bg-green-100 px-3 py-1 text-green-800">
                    {name}: <b>{qty}</b>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="overflow-x-auto rounded-xl border bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Address</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Slot</th>
                </tr>
              </thead>
              <tbody>
                {!deliveries.length && (
                  <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">No deliveries for this selection</td></tr>
                )}
                {deliveries.map((d, i) => (
                  <tr key={d.subscriptionId} className="border-b last:border-0">
                    <td className="px-4 py-3">{i + 1}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{d.name}</p>
                      <p className="text-xs text-slate-500">{d.phone}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p>{d.area}</p>
                      <p className="text-xs text-slate-500">{[d.addressLine, d.landmark].filter(Boolean).join(", ")}</p>
                    </td>
                    <td className="px-4 py-3">
                      {d.product} <span className="text-slate-500">({d.variant})</span>
                    </td>
                    <td className="px-4 py-3">{d.quantity}</td>
                    <td className="px-4 py-3">{label(d.slot)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {unpaid.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 print:hidden">
              <p className="mb-2 font-semibold text-amber-900">
                Not on the list: bill not paid for this month ({unpaid.length})
              </p>
              <ul className="space-y-1 text-sm text-amber-900">
                {unpaid.map((d) => (
                  <li key={d.subscriptionId}>
                    {d.name} · {d.phone} · {d.product} ({d.variant}) x{d.quantity} <Badge tone="amber">Unpaid</Badge>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs">Mark their invoice as paid on the Invoices page and they will appear here.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DeliveriesPage;