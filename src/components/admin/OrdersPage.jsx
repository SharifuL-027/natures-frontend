import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminOrderApi } from "../../api/admin";
import { Badge, ErrorBox, Field, Modal, inputClass } from "./adminUi";
import Pager from "./Pager";
import { formatDateTime, label, money } from "./format";

const STATUSES = ["pending", "confirmed", "processing", "out_for_delivery", "delivered", "cancelled", "returned"];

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
  ({ pending: "amber", delivered: "green", cancelled: "red", returned: "red" })[s] || "gray";

const OrderModal = ({ order, onClose }) => {
  const queryClient = useQueryClient();
  const [note, setNote] = useState("");

  const update = useMutation({
    mutationFn: (status) => adminOrderApi.updateStatus(order._id, { status, ...(note.trim() && { note: note.trim() }) }),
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

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-semibold">Customer</p>
            <p>{a.fullName}</p>
            <p>{a.phone}</p>
            <p className="text-slate-600">
              {[a.addressLine, a.area, a.district, a.landmark].filter(Boolean).join(", ")}
            </p>
          </div>
          <div>
            <p className="font-semibold">Payment</p>
            <p>
              {order.payment?.method?.toUpperCase()} · {label(order.payment?.status)}
            </p>
            <p className="text-slate-600">Placed: {formatDateTime(order.createdAt)}</p>
            {order.note && <p className="text-slate-600">Note: {order.note}</p>}
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="border-b text-xs uppercase text-slate-500">
            <tr>
              <th className="py-2">Item</th>
              <th className="py-2">Price</th>
              <th className="py-2">Qty</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((it, i) => (
              <tr key={i} className="border-b last:border-0">
                <td className="py-2">
                  {it.name} <span className="text-slate-500">({it.variantLabel})</span>
                </td>
                <td className="py-2">{money(it.price)}</td>
                <td className="py-2">{it.quantity}</td>
                <td className="py-2 text-right">{money(it.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto max-w-xs space-y-1">
          <div className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
          <div className="flex justify-between"><span>Delivery</span><span>{money(order.deliveryCharge)}</span></div>
          {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>-{money(order.discount)}</span></div>}
          <div className="flex justify-between border-t pt-1 font-semibold"><span>Total</span><span>{money(order.total)}</span></div>
        </div>

        {order.statusHistory?.length > 0 && (
          <div>
            <p className="mb-1 font-semibold">History</p>
            <ul className="space-y-1 text-slate-600">
              {order.statusHistory.map((h, i) => (
                <li key={i}>
                  {formatDateTime(h.at)} · <b>{label(h.status)}</b>
                  {h.note ? ` · ${h.note}` : ""}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="border-t pt-4">
          <p className="mb-2 font-semibold">
            Status: <Badge tone={tone(order.status)}>{label(order.status)}</Badge>
          </p>
          {next.length === 0 ? (
            <p className="text-slate-500">This order is closed. No further changes.</p>
          ) : (
            <div className="space-y-3">
              <Field label="Note (optional)">
                <input value={note} onChange={(e) => setNote(e.target.value)} className={inputClass} />
              </Field>
              <div className="flex flex-wrap gap-2">
                {next.map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={update.isPending}
                    onClick={() => update.mutate(s)}
                    className={`rounded-lg px-4 py-2 font-medium text-white disabled:opacity-60 ${
                      s === "cancelled" || s === "returned" ? "bg-red-600 hover:bg-red-700" : "bg-green-700 hover:bg-green-800"
                    }`}
                  >
                    Mark {label(s).toLowerCase()}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500">Cancelling puts the stock back.</p>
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

  const params = { page, limit: 10, ...(q && { q }), ...(status && { status }) };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "orders", params],
    queryFn: () => adminOrderApi.list(params),
  });

  const orders = data?.orders || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Orders</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQ(input.trim());
          setPage(1);
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          className={`${inputClass} max-w-xs`}
          placeholder="Order no, name or phone"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <select
          className={`${inputClass} max-w-[12rem]`}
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
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white">Search</button>
      </form>

      <ErrorBox error={error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
            )}
            {!isPending && !orders.length && (
              <tr><td colSpan="7" className="px-4 py-8 text-center text-slate-500">No orders found</td></tr>
            )}
            {orders.map((o) => (
              <tr key={o._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{o.orderNumber}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(o.createdAt)}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{o.shippingAddress?.fullName}</p>
                  <p className="text-xs text-slate-500">{o.shippingAddress?.phone}</p>
                </td>
                <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                <td className="px-4 py-3">{money(o.total)}</td>
                <td className="px-4 py-3">
                  {o.payment?.method?.toUpperCase()}
                  <p className="text-xs text-slate-500">{label(o.payment?.status)}</p>
                </td>
                <td className="px-4 py-3"><Badge tone={tone(o.status)}>{label(o.status)}</Badge></td>
                <td className="px-4 py-3 text-right">
                  <button type="button" onClick={() => setSelected(o)} className="font-medium text-green-700 hover:underline">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager pagination={data?.pagination} page={page} setPage={setPage} noun="orders" />

      {selected && <OrderModal order={selected} onClose={() => setSelected(null)} />}
    </div>
  );
};

export default OrdersPage;