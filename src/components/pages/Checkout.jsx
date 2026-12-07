import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { orderApi, settingsApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { useCart } from "../../store/cartStore";
import { useCartView } from "../../hooks/useCartView";
import { formatPrice } from "../../utils/Format";
import { isValidBdPhone, normalizePhone, saveGuestOrder } from "../../utils/guestOrders";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const emptyForm = { fullName: "", phone: "", district: "", area: "", addressLine: "", landmark: "", note: "" };

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const clearCart = useCart((s) => s.clear);
  const { items, cart, isPending, isFetching, error: cartError } = useCartView();

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  // District list and delivery charges. Normal orders are delivered all over Bangladesh.
  const settings = useQuery({ queryKey: ["shipping-settings"], queryFn: settingsApi.shipping });
  const districts = settings.data?.districts || [];
  const shipping = settings.data?.shipping;

  // Logged-in user: start with their name and phone
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({ ...f, fullName: f.fullName || user.name || "", phone: f.phone || user.phone || "" }));
  }, [user]);

  // Accepts 01711111111, +880 1711-111111, 8801711111111 etc. and sends 01XXXXXXXXX
  const phoneNumber = normalizePhone(form.phone);

  const place = useMutation({
    mutationFn: () =>
      orderApi.checkout({
        items,
        shipping: {
          fullName: form.fullName.trim(),
          phone: phoneNumber,
          district: form.district,
          area: form.area.trim(),
          addressLine: form.addressLine.trim(),
          ...(form.landmark.trim() && { landmark: form.landmark.trim() }),
        },
        paymentMethod: "cod",
        ...(form.note.trim() && { note: form.note.trim() }),
      }),
    onSuccess: ({ order }) => {
      clearCart();
      // Guests have no "My orders" page, so remember the order on this device for tracking
      if (!user) saveGuestOrder(order.orderNumber, phoneNumber);
      navigate("/order-success", { state: { order }, replace: true });
    },
  });

  if (items.length === 0 && !place.isSuccess) return <Navigate to="/cart" replace />;

  const subtotal = cart?.subtotal || 0;
  // Same rule as the server (the server decides the real charge)
  const free = shipping && shipping.freeDeliveryAbove > 0 && subtotal >= shipping.freeDeliveryAbove;
  const delivery =
    !shipping || !form.district ? null : free ? 0 : form.district === "Dhaka" ? shipping.insideDhakaCharge : shipping.outsideDhakaCharge;
  const total = subtotal + (delivery || 0);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const fieldErrors = getFieldErrors(place.error || {});
  const Err = ({ name }) => (fieldErrors[name] ? <p className="mt-1 text-xs text-red-600">{fieldErrors[name]}</p> : null);

  const onSubmit = (e) => {
    e.preventDefault();
    if (!isValidBdPhone(phoneNumber)) {
      setFormError("Please enter a valid phone number, e.g. 01XXXXXXXXX or +8801XXXXXXXXX");
      return;
    }
    if (!form.district) {
      setFormError("Please select your district");
      return;
    }
    setFormError("");
    place.mutate();
  };

  const blocked = !cart || cart.hasIssues || isFetching || place.isPending;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-3xl font-bold text-[#1F2A8C]">Checkout</h1>
      {!user && (
        <p className="mt-2 text-sm text-slate-600">
          Checking out as a guest. Already have an account?{" "}
          <Link to="/login" state={{ from: "/checkout" }} className="font-semibold text-[#48AD3E] hover:underline">
            Log in
          </Link>
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-6 grid gap-8 lg:grid-cols-[1fr_340px]" noValidate>
        {/* Delivery details */}
        <div className="space-y-4 rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6">
          <h2 className="font-bold text-[#1F2A8C]">Delivery details</h2>

          {formError && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError}
            </div>
          )}

          {place.error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <p>{getErrorMessage(place.error)}</p>
              {(place.error.response?.data?.errors || []).length > 0 && (
                <ul className="mt-1 list-disc pl-5">
                  {place.error.response.data.errors.map((e, i) => (
                    <li key={i}>{e.message}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="fullName" className="mb-1 block text-sm font-medium text-slate-700">Full name</label>
              <input id="fullName" name="fullName" autoComplete="name" value={form.fullName} onChange={onChange} className={inputClass} required />
              <Err name="shipping.fullName" />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-slate-700">Phone number</label>
              <input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                value={form.phone}
                onChange={onChange}
                className={inputClass}
                required
              />
              <Err name="shipping.phone" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="district" className="mb-1 block text-sm font-medium text-slate-700">District</label>
              <select id="district" name="district" value={form.district} onChange={onChange} className={inputClass} required>
                <option value="">Select your district</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
              <Err name="shipping.district" />
            </div>
            <div>
              <label htmlFor="area" className="mb-1 block text-sm font-medium text-slate-700">Thana / area</label>
              <input id="area" name="area" placeholder="e.g. Uttara" value={form.area} onChange={onChange} className={inputClass} required />
              <Err name="shipping.area" />
            </div>
          </div>

          <div>
            <label htmlFor="addressLine" className="mb-1 block text-sm font-medium text-slate-700">Full address</label>
            <textarea
              id="addressLine"
              name="addressLine"
              rows={2}
              placeholder="House, road, block, village"
              value={form.addressLine}
              onChange={onChange}
              className={inputClass}
              required
            />
            <Err name="shipping.addressLine" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="landmark" className="mb-1 block text-sm font-medium text-slate-700">
                Landmark <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input id="landmark" name="landmark" value={form.landmark} onChange={onChange} className={inputClass} />
            </div>
            <div>
              <label htmlFor="note" className="mb-1 block text-sm font-medium text-slate-700">
                Note <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input id="note" name="note" value={form.note} onChange={onChange} className={inputClass} />
            </div>
          </div>

          <div className="rounded-lg bg-emerald-50 p-3 text-sm text-slate-700">
            <b>Payment:</b> Cash on delivery. You pay when the order arrives. We deliver all over Bangladesh.
          </div>
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-2xl border border-emerald-100 bg-white p-5">
          <h2 className="font-bold text-[#1F2A8C]">Your order</h2>

          {cartError && <p className="mt-3 text-sm text-red-600">{getErrorMessage(cartError)}</p>}
          {isPending && <p className="mt-3 text-sm text-slate-500">Loading...</p>}

          <ul className="mt-4 space-y-2 text-sm">
            {(cart?.lines || []).map((l) => (
              <li key={l.variantId} className="flex justify-between gap-3">
                <span className="text-slate-700">
                  {l.name} {l.variantLabel && <span className="text-slate-500">({l.variantLabel})</span>} × {l.quantity}
                  {!l.available && <span className="block text-xs text-red-600">{l.issue}</span>}
                </span>
                <span className="font-medium">{formatPrice(l.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery</span>
              <span>{delivery === null ? "Select district" : free ? "Free" : formatPrice(delivery)}</span>
            </div>
            {shipping && !free && shipping.freeDeliveryAbove > 0 && (
              <p className="text-xs text-slate-500">Free delivery above {formatPrice(shipping.freeDeliveryAbove)}</p>
            )}
            <div className="flex justify-between border-t pt-2 text-base font-bold text-[#1F2A8C]">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={blocked}
            className="mt-5 w-full rounded-lg bg-[#48AD3E] py-3 font-bold text-white transition hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {place.isPending ? "Placing order..." : "Place order"}
          </button>
          {cart?.hasIssues && (
            <p className="mt-2 text-xs text-red-600">
              Some items are not available. <Link to="/cart" className="underline">Fix your cart</Link>
            </p>
          )}
        </aside>
      </form>
    </div>
  );
};

export default Checkout;