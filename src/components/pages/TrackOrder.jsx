import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { orderApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { formatDateTime, formatPrice, label } from "../../utils/Format";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const TrackOrder = () => {
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [phone, setPhone] = useState("");

  const track = useMutation({ mutationFn: () => orderApi.track(orderNumber.trim(), phone.trim()) });
  const order = track.data?.order;
  const fieldErrors = getFieldErrors(track.error || {});

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-[#1F2A8C]">Track your order</h1>
      <p className="mt-1 text-slate-600">Enter your order number and the phone number you used at checkout.</p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          track.mutate();
        }}
        className="mt-6 space-y-4 rounded-2xl border border-emerald-100 bg-white p-5"
        noValidate
      >
        {track.error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {getErrorMessage(track.error)}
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
            inputMode="numeric"
            placeholder="01XXXXXXXXX"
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

      {order && (
        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-5">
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
        </div>
      )}
    </div>
  );
};

export default TrackOrder;