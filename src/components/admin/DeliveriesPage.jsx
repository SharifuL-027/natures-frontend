import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Printer,
  Truck,
  Package,
  AlertTriangle,
  Calendar,
  MapPin,
  Clock,
  Phone,
} from "lucide-react";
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
    <div className="space-y-6">
      {/* ================= TOP HEADER & PRINT ACTION ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-lg font-bold text-[#495057]">
            Daily Delivery Schedule
          </h2>
          <p className="text-xs sm:text-[13px] text-slate-400">
            Manage and print mid-day &amp; evening milk delivery manifests by zone.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-md bg-[#0AB39C] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#099885] cursor-pointer"
        >
          <Printer className="h-4 w-4" />
          <span>Print Manifest</span>
        </button>
      </div>

      {/* ================= FILTER BAR CARD ================= */}
      <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] print:hidden">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Delivery Date" className="w-full sm:w-48">
            <div className="relative">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
          </Field>

          <Field label="Delivery Zone" className="w-full sm:w-56">
            <select
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className={inputClass}
            >
              <option value="">All zones</option>
              {(zones.data?.zones || []).map((z) => (
                <option key={z._id} value={z._id}>
                  {z.name}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Time Slot" className="w-full sm:w-44">
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className={inputClass}
            >
              <option value="">All slots</option>
              <option value="mid_day">Mid Day</option>
              <option value="evening">Evening</option>
            </select>
          </Field>
        </div>
      </div>

      <ErrorBox error={error} />

      {/* ================= SKELETON LOADING STATE ================= */}
      {isPending && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-xl bg-white p-5 shadow-2xs"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-xl bg-white shadow-2xs" />
        </div>
      )}

      {data && (
        <>
          {/* Print-only Header */}
          <div className="hidden border-b border-slate-300 pb-3 print:block">
            <p className="text-xl font-bold text-slate-900">
              Nature&apos;s Dairy — Delivery Manifest
            </p>
            <p className="text-sm text-slate-600">
              Scheduled Date: <b>{data.date}</b> · Total Drops: <b>{data.count}</b>
            </p>
          </div>

          {/* ================= VELZON KPI STAT CARDS ================= */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 print:grid-cols-2">
            {/* Card 1: Total Scheduled Drops */}
            <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Scheduled Deliveries
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0AB39C]">
                  <Calendar className="h-3.5 w-3.5" />
                  {data.date}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                    {data.count}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-400">
                    Confirmed doorstep drops
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
                  <Truck className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Card 2: Product Quantity Breakdown */}
            <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Dispatch Quantities
                </span>
                <span className="text-xs font-semibold text-[#405189]">
                  {totals.length} {totals.length === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div className="mt-3.5 flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  {totals.length > 0 ? (
                    <ul className="flex flex-wrap gap-1.5">
                      {totals.map(([name, qty]) => (
                        <li
                          key={name}
                          className="inline-flex items-center gap-1 rounded bg-[#405189]/10 px-2.5 py-1 text-xs font-semibold text-[#405189]"
                        >
                          <span>{name}:</span>
                          <b className="text-[#1F2A8C]">{qty}</b>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 pt-1">
                      No items to dispatch
                    </p>
                  )}
                </div>

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
                  <Package className="h-5 w-5" />
                </div>
              </div>
            </div>

            {/* Card 3: Unpaid Held Back Count */}
            <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5 print:hidden">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Unpaid Subscriptions
                </span>
                <span
                  className={`text-xs font-semibold ${
                    unpaid.length > 0 ? "text-[#F7B84B]" : "text-[#0AB39C]"
                  }`}
                >
                  {unpaid.length > 0 ? "Action needed" : "All clear"}
                </span>
              </div>

              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                    {unpaid.length}
                  </p>
                  <p className="mt-2 text-xs font-medium text-slate-400">
                    Excluded until monthly bill is paid
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
                  <AlertTriangle className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* ================= MAIN DELIVERY MANIFEST TABLE CARD ================= */}
          <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
            {/* Table Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
              <h3 className="text-[15px] font-bold text-[#495057]">
                Delivery List ({data.count})
              </h3>
              <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
                Date: {data.date}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 w-14">#</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Delivery Address</th>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5 text-center">Qty</th>
                    <th className="px-5 py-3.5">Slot</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {!deliveries.length && (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-5 py-12 text-center text-sm text-slate-400"
                      >
                        No deliveries scheduled for this selection.
                      </td>
                    </tr>
                  )}
                  {deliveries.map((d, i) => (
                    <tr
                      key={d.subscriptionId}
                      className="transition-colors hover:bg-[#F3F6F9]/60"
                    >
                      <td className="px-5 py-3.5 font-semibold text-slate-400">
                        {String(i + 1).padStart(2, "0")}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#405189]/10 text-xs font-bold text-[#405189] print:hidden">
                            {d.name?.charAt(0)?.toUpperCase() || "C"}
                          </div>
                          <div>
                            <p className="font-semibold text-[#495057]">
                              {d.name}
                            </p>
                            <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-400">
                              <Phone className="h-3 w-3" />
                              {d.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3.5">
                        <p className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <MapPin className="h-3.5 w-3.5 text-[#0AB39C] shrink-0" />
                          {d.area}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {[d.addressLine, d.landmark].filter(Boolean).join(", ")}
                        </p>
                      </td>

                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-[#495057]">
                          {d.product}
                        </span>{" "}
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                          {d.variant}
                        </span>
                      </td>

                      <td className="px-5 py-3.5 text-center">
                        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#0AB39C]/12 px-2 text-xs font-bold text-[#0AB39C]">
                          {d.quantity}
                        </span>
                      </td>

                      <td className="px-5 py-3.5">
                        <Badge tone={d.slot === "mid_day" ? "green" : "blue"}>
                          <Clock className="h-3 w-3" />
                          {label(d.slot)}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ================= UNPAID SUBSCRIPTIONS ALERT CARD ================= */}
          {unpaid.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-[#F7B84B]/40 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)] print:hidden">
              <div className="flex items-center justify-between border-b border-[#F7B84B]/25 bg-[#F7B84B]/12 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-[#D99B26]" />
                  <p className="text-sm font-bold text-[#8A6114]">
                    Not on the list: bill not paid for this month ({unpaid.length})
                  </p>
                </div>
                <Badge tone="amber">Action Required</Badge>
              </div>

              <div className="p-5">
                <ul className="divide-y divide-slate-100 text-sm">
                  {unpaid.map((d) => (
                    <li
                      key={d.subscriptionId}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="text-slate-700">
                        <span className="font-semibold text-[#495057]">
                          {d.name}
                        </span>{" "}
                        <span className="text-slate-400">·</span>{" "}
                        <span className="text-xs text-slate-500">{d.phone}</span>{" "}
                        <span className="text-slate-400">·</span>{" "}
                        <span className="font-medium">
                          {d.product} ({d.variant}) ×{d.quantity}
                        </span>
                      </div>
                      <Badge tone="amber">Unpaid</Badge>
                    </li>
                  ))}
                </ul>
                <p className="mt-3.5 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  Mark their invoice as paid on the <b>Invoices</b> page and they will appear here automatically.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default DeliveriesPage;