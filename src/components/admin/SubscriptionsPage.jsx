import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarSync,
  CheckCircle2,
  Clock,
  Search,
  Phone,
  MapPin,
  Calendar,
  Truck,
  X,
} from "lucide-react";
import { adminSubscriptionApi } from "../../api/admin";
import { Badge, ErrorBox, inputClass } from "./adminUi";
import Pager from "./Pager";
import { formatDate, label } from "./format";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const tone = (s) =>
  ({ active: "green", pending_payment: "amber", cancelled: "red" })[s] || "gray";

const scheduleText = (sch = {}) => {
  const days = sch.daysOfWeek?.length
    ? ` (${sch.daysOfWeek.map((d) => DAYS[d]).join(", ")})`
    : "";
  return `${label(sch.frequency)}${days} · ${label(sch.slot)}`;
};

const SubscriptionsPage = () => {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = {
    page,
    limit: 10,
    ...(q && { q }),
    ...(status && { status }),
  };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "subscriptions", params],
    queryFn: () => adminSubscriptionApi.list(params),
  });

  const subs = data?.subscriptions || [];
  const totalCount = data?.pagination?.total ?? subs.length;
  const activeOnPage = subs.filter((s) => s.status === "active").length;
  const pendingOnPage = subs.filter(
    (s) => s.status === "pending_payment"
  ).length;

  return (
    <div className="space-y-6">
      {/* ================= TOP PAGE HEADER ================= */}
      <div>
        <h2 className="text-lg font-bold text-[#495057]">
          Milk Subscriptions
        </h2>
        <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
          Monitor recurring customer delivery schedules, active plans, and payment activation status.
        </p>
      </div>

      {/* ================= VELZON KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Subscriptions
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              {status ? label(status) : "All Plans"}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {totalCount}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Matching filter records
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <CalendarSync className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Active (This Page)
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              Delivering
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {activeOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Currently receiving scheduled drops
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
              Pending Payment (This Page)
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              On hold
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {pendingOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Awaiting first invoice settlement
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= SEARCH & STATUS FILTER BAR ================= */}
      <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQ(input.trim());
            setPage(1);
          }}
          className="flex flex-wrap items-center gap-3"
        >
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className={`${inputClass} pl-9`}
              placeholder="Name, phone or product"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <select
            className={`${inputClass} w-full sm:max-w-[12rem]`}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="pending_payment">Pending payment</option>
            <option value="active">Active</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-md bg-[#405189] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#32406e] cursor-pointer"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
          </button>

          {(q || status) && (
            <button
              type="button"
              onClick={() => {
                setInput("");
                setQ("");
                setStatus("");
                setPage(1);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#F3F3F9] px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </form>
      </div>

      <ErrorBox error={error} />

      {/* ================= MAIN SUBSCRIPTIONS TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-bold text-[#495057]">
            Subscriber Plans
          </h3>
          <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
            Showing {subs.length} of {totalCount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Schedule</th>
                <th className="px-5 py-3.5">Start Date</th>
                <th className="px-5 py-3.5">Next Delivery</th>
                <th className="px-5 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isPending &&
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan="6" className="px-5 py-4">
                      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!isPending && !subs.length && (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No subscriptions found matching your search.
                  </td>
                </tr>
              )}

              {!isPending &&
                subs.map((s) => (
                  <tr
                    key={s._id}
                    className="transition-colors hover:bg-[#F3F6F9]/60"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#405189]/10 text-xs font-bold text-[#405189]">
                          {s.deliveryAddress?.fullName
                            ?.charAt(0)
                            ?.toUpperCase() || "S"}
                        </div>
                        <div>
                          <p className="font-semibold text-[#495057]">
                            {s.deliveryAddress?.fullName}
                          </p>
                          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <Phone className="h-3 w-3" />
                              {s.deliveryAddress?.phone}
                            </span>
                            {s.deliveryAddress?.area && (
                              <span className="inline-flex items-center gap-1 text-[#0AB39C] font-medium">
                                <MapPin className="h-3 w-3" />
                                {s.deliveryAddress?.area}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="font-bold text-[#495057]">
                        {s.productName}
                      </span>{" "}
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        {s.variantLabel} ×{s.quantity}
                      </span>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-[#405189]/8 px-2.5 py-1 text-xs font-semibold text-[#405189]">
                        <Calendar className="h-3.5 w-3.5" />
                        {scheduleText(s.schedule)}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                      {formatDate(s.startDate)}
                    </td>

                    <td className="px-5 py-3.5">
                      {s.status === "active" ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0AB39C]">
                          <Truck className="h-3.5 w-3.5" />
                          {formatDate(s.nextDeliveryDate)}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge tone={tone(s.status)}>{label(s.status)}</Badge>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pager
        pagination={data?.pagination}
        page={page}
        setPage={setPage}
        noun="subscriptions"
      />
    </div>
  );
};

export default SubscriptionsPage;