import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../store/authStore";
import { formatPrice } from "../../utils/Format";
import { InvoiceButton } from "../shared/Invoice";

const OrderSuccess = () => {
  const { state } = useLocation();
  const { user } = useAuth();
  const order = state?.order;

  // Opened directly or after a refresh: there is nothing to show
  if (!order) return <Navigate to="/" replace />;

  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-[#48AD3E]">✓</div>
      <h1 className="mt-4 text-3xl font-bold text-[#1F2A8C]">Thank you! Your order is placed</h1>
      <p className="mt-2 text-slate-600">We will confirm it shortly. You pay in cash when it arrives.</p>

      <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-5 text-left">
        <div className="flex justify-between text-sm">
          <span className="text-slate-500">Order number</span>
          <span className="font-bold">{order.orderNumber}</span>
        </div>
        <div className="mt-2 flex justify-between text-sm">
          <span className="text-slate-500">Deliver to</span>
          <span className="text-right">
            {order.shippingAddress.fullName}, {order.shippingAddress.phone}
          </span>
        </div>
        <ul className="mt-3 space-y-1 border-t pt-3 text-sm">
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
          <span>Total (incl. delivery {formatPrice(order.deliveryCharge)})</span>
          <span>{formatPrice(order.total)}</span>
        </div>
      </div>

      {!user && (
        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Save your order number and phone number. You need both to track this order.
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <InvoiceButton
          order={order}
          className="inline-flex items-center gap-2 rounded-lg border border-[#1F2A8C] px-5 py-2.5 font-semibold text-[#1F2A8C] hover:bg-slate-50 cursor-pointer"
        >
          Download invoice
        </InvoiceButton>
        <Link
          to={`/track-order?order=${order.orderNumber}`}
          className="rounded-lg border border-[#48AD3E] px-5 py-2.5 font-semibold text-[#48AD3E] hover:bg-emerald-50"
        >
          Track this order
        </Link>
        <Link to="/products" className="rounded-lg bg-[#48AD3E] px-5 py-2.5 font-semibold text-white hover:bg-[#3d9634]">
          Continue shopping
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;