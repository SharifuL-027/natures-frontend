import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation, useQueries } from "@tanstack/react-query";
import { orderApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { formatDateTime, formatPrice, label } from "../../utils/Format";
import { InvoiceButton } from "../shared/Invoice";
import { getGuestOrders, isValidBdPhone, normalizePhone, removeGuestOrder, saveGuestOrder } from "../../utils/guestOrders";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const OrderCard = ({ order }) => (
  <div className="rounded-2xl border border-emerald-100 bg-white p-5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="font-bold">{order.orderNumber}</p>
      <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">{label(order.status)}</span>
    </div>
    <p className="mt-1 text-sm text-slate-500">Placed {formatDateTime(order.createdAt)}</p>

    <ol className="mt-4 space-y-2 border-l-2 border-emerald-200 pl-4 text-sm">
      {order.statusHistory.map((h, i) => (
        <li key={i}>
          <b>{label(h.status)}</b> <span className="text-slate-500">· {formatDateTime(h.at)}</span>
        </li>
      ))}
    </ol>

    <ul className="mt-4 space-y-1 border-t pt-3 text-sm">
      {order.items.map((i, idx) => (
        <li key={idx} className="flex justify-between gap-3">
          <span>
            {i.name} ({i.variantLabel}) × {i.quantity}
          </span>
          <span>{formatPrice(i.lineTotal)}</span>
        </li>
      ))}
    </ul>
    <div className="mt-3 flex justify-between border-t pt-3 font-bold text-[#1F2A8C]">
      <span>Total</span>
      <span>{formatPrice(order.total)}</span>
    </div>
    <p className="mt-2 text-xs text-slate-500">
      Payment: {order.payment.method.toUpperCase()} ({label(order.payment.status)})
    </p>
    <div className="mt-3">
      <InvoiceButton order={order} />
    </div>
  </div>
);

const TrackOrder = () => {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");

  // Orders placed on this browser (saved at checkout)
  const [saved, setSaved] = useState(getGuestOrders);
  const savedQueries = useQueries({
    queries: saved.map((o) => ({
      queryKey: ["track-order", o.orderNumber],
      queryFn: () => orderApi.track(o.orderNumber, o.phone),
      retry: false,
    })),
  });

  // Manual lookup with order number + phone
  const track = useMutation({
    mutationFn: ({ number, phoneNumber }) => orderApi.track(number, phoneNumber),
    onSuccess: ({ order }, { phoneNumber }) => {
      // Remember it, so it shows up in the list next time
      saveGuestOrder(order.orderNumber, phoneNumber);
      setSaved(getGuestOrders());
    },
  });
  const manualOrder = track.data?.order;
  const fieldErrors = getFieldErrors(track.error || {});

  const onSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    const phoneNumber = normalizePhone(phone);
    if (!isValidBdPhone(phoneNumber)) return setFormError("Please enter a valid phone number, e.g. 01XXXXXXXXX or +8801XXXXXXXXX");
    track.mutate({ number: orderNumber.trim(), phoneNumber });
  };

  const onRemove = (number) => {
    removeGuestOrder(number);
    setSaved(getGuestOrders());
  };

  const hasSaved = saved.length > 0;
  // Show the manual result separately only if it is not already in the saved list
  const showManual = manualOrder && !saved.some((o) => o.orderNumber === manualOrder.orderNumber);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-[#1F2A8C]">Track your order</h1>
      <p className="mt-1 text-slate-600">
        {hasSaved
          ? "Your recent orders from this device are shown below."
          : "Enter your order number and the phone number you used at checkout."}
      </p>

      {/* Orders saved on this browser */}
      {hasSaved && (
        <div className="mt-6 space-y-4">
          {saved.map((o, idx) => {
            const q = savedQueries[idx];
            if (!q || q.isPending) {
              return (
                <div key={o.orderNumber} className="rounded-2xl border border-emerald-100 bg-white p-5 text-sm text-slate-500">
                  Loading {o.orderNumber}...
                </div>
              );
            }
            if (q.isError) {
              return (
                <div key={o.orderNumber} className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                  <p className="font-bold">{o.orderNumber}</p>
                  <p className="mt-1">{getErrorMessage(q.error)}</p>
                  <button type="button" onClick={() => onRemove(o.orderNumber)} className="mt-2 font-semibold underline">
                    Remove from this list
                  </button>
                </div>
              );
            }
            return <OrderCard key={o.orderNumber} order={q.data.order} />;
          })}
        </div>
      )}

      {/* Manual lookup */}
      <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-2xl border border-emerald-100 bg-white p-5" noValidate>
        {hasSaved && <h2 className="font-bold text-[#1F2A8C]">Track another order</h2>}
        {(formError || track.error) && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError || getErrorMessage(track.error)}
          </div>
        )}
        <div>
          <label htmlFor="orderNumber" className="mb-1 block text-sm font-medium text-slate-700">Order number</label>
          <input
            id="orderNumber"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="NS-20261202-XXXXX"
            className={inputClass}
            required
          />
          {fieldErrors.orderNumber && <p className="mt-1 text-xs text-red-600">{fieldErrors.orderNumber}</p>}
        </div>
        <div>
          <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">Phone number</label>
          <input
            id="phone"
            type="tel"
            placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputClass}
            required
          />
          {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
        </div>
        <button
          type="submit"
          disabled={track.isPending}
          className="w-full rounded-lg bg-[#48AD3E] py-2.5 font-bold text-white hover:bg-[#3d9634] disabled:opacity-60"
        >
          {track.isPending ? "Searching..." : "Track order"}
        </button>
      </form>

      {showManual && (
        <div className="mt-6">
          <OrderCard order={manualOrder} />
        </div>
      )}
    </div>
  );
};

export default TrackOrder;