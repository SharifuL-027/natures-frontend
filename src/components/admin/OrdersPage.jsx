import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Search,
  Eye,
  MapPin,
  CreditCard,
  Phone,
  History,
  Info,
  X,
} from "lucide-react";
import { adminOrderApi } from "../../api/admin";
import { Badge, ErrorBox, Field, Modal, inputClass } from "./adminUi";
import Pager from "./Pager";
import { InvoiceButton } from "../shared/Invoice";
import { formatDateTime, label, money } from "./format";

const STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
];

// Same rules as the backend (STATUS_FLOW). The backend still checks every change.
const NEXT = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["out_for_delivery", "cancelled"],
  out_for_delivery: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

const tone = (s) =>
  ({
    pending: "amber",
    confirmed: "blue",
    processing: "blue",
    out_for_delivery: "blue",
    delivered: "green",
    cancelled: "red",
    returned: "red",
  })[s] || "gray";

const OrderModal = ({ order, onClose }) => {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");

  const update = useMutation({
    mutationFn: (status) =>
      adminOrderApi.updateStatus(order._id, {
        status,
        ...(note.trim() && { note: note.trim() }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
      onClose();
    },
  });

  const a = order.shippingAddress || {};
  const next = NEXT[order.status] || [];

  return (
    <Modal title={`Order ${order.orderNumber}`} onClose={onClose} wide>
      <div className="space-y-5 text-sm">
        <ErrorBox error={update.error} />

        {/* Customer & Payment Info Cards */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-[#F3F6F9]/70 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#405189]">
              Customer &amp; Shipping
            </p>
            <p className="font-bold text-[#495057]">{a.fullName}</p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
              <Phone className="h-3.5 w-3.5 text-[#0AB39C]" />
              {a.phone}
            </p>
            <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500 leading-relaxed">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#405189]" />
              <span>
                {[a.addressLine, a.area, a.district, a.landmark]
                  .filter(Boolean)
                  .join(", ")}
              </span>
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-[#F3F6F9]/70 p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#405189]">
              Payment &amp; Order Meta
            </p>
            <p className="inline-flex items-center gap-1.5 font-bold text-[#495057]">
              <CreditCard className="h-4 w-4 text-[#0AB39C]" />
              {order.payment?.method?.toUpperCase()} ·{" "}
              <span className="text-[#0AB39C]">
                {label(order.payment?.status)}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Placed: <b>{formatDateTime(order.createdAt)}</b>
            </p>
            {order.note && (
              <p className="mt-1.5 rounded bg-white px-2.5 py-1.5 text-xs text-slate-600 border border-slate-200/60">
                <b>Note:</b> {order.note}
              </p>
            )}
          </div>
        </div>

        {/* Ordered Items Table */}
        <div className="overflow-hidden rounded-xl border border-slate-200/80">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3 text-center">Qty</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((it, i) => (
                <tr key={i}>
                  <td className="px-4 py-3 font-medium text-[#495057]">
                    {it.name}{" "}
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                      {it.variantLabel}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {money(it.price)}
                  </td>
                  <td className="px-4 py-3 text-center font-semibold text-slate-700">
                    {it.quantity}
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#495057]">
                    {money(it.lineTotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals Breakdown Box */}
        <div className="ml-auto max-w-xs rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-4 space-y-1.5 text-xs sm:text-sm">
          <div className="flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium">{money(order.subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Delivery</span>
            <span className="font-medium">{money(order.deliveryCharge)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#0AB39C]">
              <span>Discount</span>
              <span className="font-semibold">-{money(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-[#1F2A8C]">
            <span>Total</span>
            <span>{money(order.total)}</span>
          </div>
        </div>

        {/* Status History Timeline */}
        {order.statusHistory?.length > 0 && (
          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <History className="h-3.5 w-3.5 text-[#405189]" />
              Status History
            </p>
            <ul className="space-y-1.5 text-xs text-slate-600">
              {order.statusHistory.map((h, i) => (
                <li key={i} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#0AB39C]" />
                  <span>{formatDateTime(h.at)}</span>
                  <span>·</span>
                  <b className="text-[#495057]">{label(h.status)}</b>
                  {h.note ? <span className="text-slate-500">· {h.note}</span> : ""}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Update Status Actions */}
        <div className="border-t border-slate-100 pt-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Current Status:
              </span>
              <Badge tone={tone(order.status)}>{label(order.status)}</Badge>
            </div>
            <InvoiceButton order={order} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#405189] transition hover:bg-[#405189] hover:text-white cursor-pointer">
              Print invoice
            </InvoiceButton>
          </div>

          {next.length === 0 ? (
            <p className="rounded-lg bg-slate-100 px-3.5 py-2.5 text-xs font-medium text-slate-500">
              This order is closed. No further changes.
            </p>
          ) : (
            <div className="space-y-3">
              <Field label="Note (optional)">
                <input
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add an internal or customer note..."
                  className={inputClass}
                />
              </Field>
              <div className="flex flex-wrap gap-2.5">
                {next.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={update.isPending}
                    onClick={() => update.mutate(s)}
                    className={`rounded-md px-4 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition disabled:opacity-60 cursor-pointer ${
                      s === "cancelled" || s === "returned"
                        ? "bg-[#F06548] hover:bg-[#d95338]"
                        : "bg-[#0AB39C] hover:bg-[#099885]"
                    }`}
                  >
                    Mark {label(s).toLowerCase()}
                  </button>
                ))}
              </div>
              <p className="flex items-center gap-1.5 text-xs text-slate-400">
                <Info className="h-3.5 w-3.5" />
                <span>Cancelling puts the stock back automatically.</span>
              </p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

const OrdersPage = () => {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);

  const params = {
    page,
    limit: 10,
    ...(q && { q }),
    ...(status && { status }),
  };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => adminOrderApi.list(params),
  });

  const orders = data?.orders || [];
  const totalCount = data?.pagination?.total ?? orders.length;
  const pendingOnPage = orders.filter((o) => o.status === "pending").length;
  const deliveredOnPage = orders.filter((o) => o.status === "delivered").length;

  return (
    <div className="space-y-6">
      {/* ================= TOP PAGE HEADER ================= */}
      <div>
        <h2 className="text-lg font-bold text-[#495057]">Store Orders</h2>
        <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
          Track, verify, and update customer order fulfillment statuses.
        </p>
      </div>

      {/* ================= VELZON KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Orders
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              {status ? label(status) : "All"}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {totalCount}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Matching filter results
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <ShoppingBag className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Pending (This Page)
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              Needs review
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {pendingOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Awaiting confirmation
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <Clock className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Delivered (This Page)
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              Completed
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {deliveredOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Successfully fulfilled
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
              <CheckCircle2 className="h-5 w-5" />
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
              placeholder="Order no, name or phone"
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
          </div>

          <select
            className={`${inputClass} w-full sm:max-w-48`}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {label(s)}
              </option>
            ))}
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

      {/* ================= MAIN ORDERS TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-bold text-[#495057]">Order List</h3>
          <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
            Showing {orders.length} of {totalCount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-195 text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5 text-center">Items</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Payment</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isPending &&
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan="7" className="px-5 py-4">
                      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!isPending && !orders.length && (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No orders found matching your search.
                  </td>
                </tr>
              )}

              {!isPending &&
                orders.map((o) => (
                  <tr
                    key={o._id}
                    className="transition-colors hover:bg-[#F3F6F9]/60"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#405189]">
                        {o.orderNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {formatDateTime(o.createdAt)}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#405189]/10 text-xs font-bold text-[#405189]">
                          {o.shippingAddress?.fullName
                            ?.charAt(0)
                            ?.toUpperCase() || "C"}
                        </div>
                        <div>
                          <p className="font-semibold text-[#495057]">
                            {o.shippingAddress?.fullName}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-400">
                            <Phone className="h-3 w-3" />
                            {o.shippingAddress?.phone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#405189]/10 px-2 text-xs font-bold text-[#405189]">
                        {o.items.reduce((s, i) => s + i.quantity, 0)}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 font-bold text-[#495057]">
                      {money(o.total)}
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="text-xs font-bold text-slate-700">
                        {o.payment?.method?.toUpperCase()}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-slate-400">
                        {label(o.payment?.status)}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge tone={tone(o.status)}>{label(o.status)}</Badge>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-2">
                      <InvoiceButton order={o} className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-[#405189] transition hover:bg-[#405189] hover:text-white cursor-pointer">
                        Invoice
                      </InvoiceButton>
                      <button
                        type="button"
                        onClick={() => setSelected(o)}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0AB39C]/12 px-3 py-1.5 text-xs font-bold text-[#0AB39C] transition hover:bg-[#0AB39C] hover:text-white cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
                      </div>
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
        noun="orders"
      />

      {selected && (
        <OrderModal order={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
};

export default OrdersPage;