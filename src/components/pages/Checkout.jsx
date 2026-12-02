import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { orderApi, userApi, zoneApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { useCart } from "../../store/cartStore";
import { useCartView } from "../../hooks/useCartView";
import { formatPrice } from "../../utils/Format";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const emptyForm = { fullName: "", phone: "", zoneId: "", area: "", addressLine: "", landmark: "", note: "" };

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const clearCart = useCart((s) => s.clear);
  const { items, cart, isPending, isFetching, error: cartError } = useCartView();

  const [form, setForm] = useState(emptyForm);
  const [savedId, setSavedId] = useState("");

  const zones = useQuery({ queryKey: ["zones"], queryFn: zoneApi.list });
  const saved = useQuery({ queryKey: ["addresses"], queryFn: userApi.addresses, enabled: Boolean(user) });
  const addresses = saved.data?.addresses || [];

  const fillFrom = (a) =>
    setForm((f) => ({
      ...f,
      fullName: a.fullName || "",
      phone: a.phone || "",
      zoneId: a.zone?._id || a.zone || "",
      area: a.area || "",
      addressLine: a.addressLine || "",
      landmark: a.landmark || "",
    }));

  // Logged-in user: start with the default saved address, or at least their name and phone
  useEffect(() => {
    if (!user) return;
    const def = addresses.find((a) => a.isDefault) || addresses[0];
    if (def) {
      setSavedId(def._id);
      fillFrom(def);
    } else {
      setForm((f) => ({ ...f, fullName: f.fullName || user.name || "", phone: f.phone || user.phone || "" }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?._id, saved.data]);

  const place = useMutation({
    mutationFn: () =>
      orderApi.checkout({
        items,
        shipping: {
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          zoneId: form.zoneId,
          ...(form.area.trim() && { area: form.area.trim() }),
          addressLine: form.addressLine.trim(),
          ...(form.landmark.trim() && { landmark: form.landmark.trim() }),
        },
        paymentMethod: "cod",
        ...(form.note.trim() && { note: form.note.trim() }),
      }),
    onSuccess: ({ order }) => {
      clearCart();
      navigate("/order-success", { state: { order }, replace: true });
    },
  });

  if (items.length === 0 && !place.isSuccess) return <Navigate to="/cart" replace />;

  const zone = (zones.data?.zones || []).find((z) => z._id === form.zoneId);
  const subtotal = cart?.subtotal || 0;
  const free = zone && zone.freeDeliveryAbove > 0 && subtotal >= zone.freeDeliveryAbove;
  const delivery = zone ? (free ? 0 : zone.deliveryCharge) : null;
  const total = subtotal + (delivery || 0);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const fieldErrors = getFieldErrors(place.error || {});
  const Err = ({ name }) => (fieldErrors[name] ? <p className="mt-1 text-xs text-red-600">{fieldErrors[name]}</p> : null);

  const onSubmit = (e) => {
    e.preventDefault();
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

          {addresses.length > 0 && (
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Use a saved address</label>
              <select
                value={savedId}
                onChange={(e) => {
                  setSavedId(e.target.value);
                  const a = addresses.find((x) => x._id === e.target.value);
                  if (a) fillFrom(a);
                  else setForm(emptyForm);
                }}
                className={inputClass}
              >
                {addresses.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.label} · {a.addressLine}
                  </option>
                ))}
                <option value="">Enter a new address</option>
              </select>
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
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={onChange}
                className={inputClass}
                required
              />
              <Err name="shipping.phone" />
            </div>
          </div>

          <div>
            <label htmlFor="zoneId" className="mb-1 block text-sm font-medium text-slate-700">Delivery area</label>
            <select id="zoneId" name="zoneId" value={form.zoneId} onChange={onChange} className={inputClass} required>
              <option value="">Select your area</option>
              {(zones.data?.zones || []).map((z) => (
                <option key={z._id} value={z._id}>
                  {z.name}
                  {z.city ? `, ${z.city}` : ""}
                </option>
              ))}
            </select>
            {zones.data && zones.data.zones.length === 0 && (
              <p className="mt-1 text-xs text-red-600">We are not delivering anywhere yet. Please check back soon.</p>
            )}
            <Err name="shipping.zoneId" />
          </div>

          <div>
            <label htmlFor="addressLine" className="mb-1 block text-sm font-medium text-slate-700">Full address</label>
            <textarea
              id="addressLine"
              name="addressLine"
              rows={2}
              placeholder="House, road, block"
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
            <b>Payment:</b> Cash on delivery. You pay when the order arrives.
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
              <span>{delivery === null ? "Select area" : free ? "Free" : formatPrice(delivery)}</span>
            </div>
            {zone && !free && zone.freeDeliveryAbove > 0 && (
              <p className="text-xs text-slate-500">Free delivery above {formatPrice(zone.freeDeliveryAbove)}</p>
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