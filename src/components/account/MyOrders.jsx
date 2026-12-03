import { useState } from "react";
import { Link } from "react-router-dom";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderApi } from "../../api/endpoints";
import { Empty, ErrorText, Pill, btnOutline } from "./ui";
import { formatDateTime, formatPrice, label } from "../../utils/Format";

const tone = (s) => ({ pending: "amber", delivered: "green", cancelled: "red", returned: "red" })[s] || "gray";
const CANCELLABLE = ["pending", "confirmed"]; // same rule as the server

const OrderCard = ({ order }) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const cancel = useMutation({
    mutationFn: () => orderApi.cancel(order._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-orders"] }),
  });

  const onCancel = () => {
    if (window.confirm("Cancel this order?")) cancel.mutate();
  };

  return (
    <article className="rounded-2xl border border-emerald-100 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold text-[#1F2A8C]">{order.orderNumber}</p>
          <p className="text-sm text-slate-500">{formatDateTime(order.createdAt)}</p>
        </div>
        <Pill tone={tone(order.status)}>{label(order.status)}</Pill>
      </div>

      <p className="mt-2 text-sm text-slate-600">
        {order.items.reduce((n, i) => n + i.quantity, 0)} items · <b className="text-[#1F2A8C]">{formatPrice(order.total)}</b> · {order.payment?.method?.toUpperCase()} ({label(order.payment?.status)})
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setOpen((o) => !o)} className={btnOutline}>
          {open ? "Hide details" : "View details"}
        </button>
        {CANCELLABLE.includes(order.status) && (
          <button type="button" onClick={onCancel} disabled={cancel.isPending} className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
            Cancel order
          </button>
        )}
      </div>

      {open && (
        <div className="mt-4 space-y-3 border-t pt-4 text-sm">
          <ul className="space-y-1">
            {order.items.map((i, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span>{i.name} ({i.variantLabel}) × {i.quantity}</span>
                <span>{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between text-slate-600"><span>Delivery</span><span>{formatPrice(order.deliveryCharge)}</span></div>
          <p className="text-slate-600">
            Deliver to: {order.shippingAddress?.fullName}, {order.shippingAddress?.phone},{" "}
            {[order.shippingAddress?.addressLine, order.shippingAddress?.area, order.shippingAddress?.district].filter(Boolean).join(", ")}
          </p>
          <ol className="space-y-1 border-l-2 border-emerald-200 pl-3">
            {order.statusHistory.map((h, i) => (
              <li key={i}><b>{label(h.status)}</b> <span className="text-slate-500">· {formatDateTime(h.at)}</span></li>
            ))}
          </ol>
        </div>
      )}

      <div className="mt-2"><ErrorText error={cancel.error} /></div>
    </article>
  );
};

const MyOrders = () => {
  const [page, setPage] = useState(1);
  const { data, isPending, error } = useQuery({
    queryKey: ["my-orders", page],
    queryFn: () => orderApi.mine({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const orders = data?.orders || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-[#1F2A8C]">My orders</h2>
      <p className="text-sm text-slate-500">Orders you placed while logged in. Orders placed as a guest can be found with Track order.</p>

      <ErrorText error={error} />
      {isPending && <p className="text-slate-500">Loading...</p>}
      {!isPending && !error && orders.length === 0 && (
        <Empty>
          No orders yet. <Link to="/products" className="font-bold text-[#48AD3E] hover:underline">Start shopping</Link>
        </Empty>
      )}
      {orders.map((o) => <OrderCard key={o._id} order={o} />)}

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btnOutline}>Previous</button>
          <span className="text-slate-600">Page {pagination.page} of {pagination.pages}</span>
          <button type="button" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className={btnOutline}>Next</button>
        </div>
      )}
    </div>
  );
};

export default MyOrders;