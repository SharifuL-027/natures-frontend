import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Truck,
  MapPin,
  User,
  Phone,
  Navigation,
  FileText,
  Banknote,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  LogIn,
  Receipt,
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { orderApi, zoneApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import { useCart } from "../../store/cartStore";
import { useCartView } from "../../hooks/useCartView";
import { formatPrice } from "../../utils/Format";
import { isValidBdPhone, normalizePhone, saveGuestOrder } from "../../utils/guestOrders";

const inputClass =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#1F2A8C] placeholder:text-slate-400 outline-none transition-all duration-200 focus:border-[#48AD3E] focus:ring-4 focus:ring-[#48AD3E]/15";

const emptyForm = { fullName: "", phone: "", zoneId: "", area: "", addressLine: "", landmark: "", note: "" };

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const clearCart = useCart((s) => s.clear);
  const { items, cart, isPending, isFetching, error: cartError } = useCartView();

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  // Normal orders are delivered only inside the active delivery zones (the same zones as milk subscriptions)
  const zonesQ = useQuery({ queryKey: ["zones"], queryFn: zoneApi.list });
  const zones = zonesQ.data?.zones || [];
  const zone = zones.find((z) => z._id === form.zoneId);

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
          zoneId: form.zoneId,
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
  const free = Boolean(zone) && zone.freeDeliveryAbove > 0 && subtotal >= zone.freeDeliveryAbove;
  const delivery = !zone ? null : free ? 0 : zone.deliveryCharge || 0;
  const total = subtotal + (delivery || 0);

  const onChange = (e) => {
    const { name, value } = e.target;
    // A new zone has its own areas, so clear the previous area
    setForm(name === "zoneId" ? { ...form, zoneId: value, area: "" } : { ...form, [name]: value });
  };
  const fieldErrors = getFieldErrors(place.error || {});
  const Err = ({ name }) =>
    fieldErrors[name] ? <p className="mt-1.5 text-xs font-medium text-red-600">{fieldErrors[name]}</p> : null;

  const onSubmit = (e) => {
    e.preventDefault();
    if (!isValidBdPhone(phoneNumber)) {
      setFormError("Please enter a valid phone number, e.g. 01XXXXXXXXX or +8801XXXXXXXXX");
      return;
    }
    if (!form.zoneId) {
      setFormError("Please select your delivery area");
      return;
    }
    setFormError("");
    place.mutate();
  };

  const blocked = !cart || cart.hasIssues || isFetching || place.isPending;

  return (
    <div className="min-h-screen bg-[#F7F4EB]/75 py-8 sm:py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* ================= TOP HEADER BANNER CARD ================= */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-100/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(31,42,140,0.04)]">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#48AD3E]/8 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-[#1F2A8C]/6 blur-2xl" />

          <div className="relative z-10">
            <Link
              to="/products"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4EB] px-3.5 py-1.5 text-xs sm:text-sm outfit-bold text-[#1F2A8C] transition-colors hover:bg-[#48AD3E] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[2.4]" />
              <span>Continue shopping</span>
            </Link>

            <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="hidden sm:flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
                  <ShoppingBag className="h-6 w-6 stroke-[2.2]" />
                </div>
                <div>
                  <h1 className="mt-0.5 text-2xl sm:text-3xl outfit-bold text-[#1F2A8C]">Checkout</h1>
                  <p className="mt-1 text-sm text-slate-600 dm-medium">
                    Complete your delivery details to receive farm-fresh dairy at your door.
                  </p>
                </div>
              </div>

              {!user && (
                <div className="flex items-center justify-between sm:justify-start gap-3 rounded-2xl border border-emerald-100 bg-[#F7F4EB]/85 px-4 py-3 text-xs sm:text-sm">
                  <span className="text-slate-600 font-medium">Checking out as guest</span>
                  <Link
                    to="/login"
                    state={{ from: "/checkout" }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1F2A8C] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#48AD3E]"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    <span>Log in</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= MAIN 2-COLUMN CHECKOUT FORM ================= */}
        <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_365px]" noValidate>
          {/* Left Column: Delivery Details + Payment Method */}
          <div className="space-y-6">
            {/* Delivery Details Card */}
            <div className="overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
              <div className="flex items-center gap-3 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#48AD3E]/12 text-[#48AD3E]">
                  <MapPin className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">Delivery details</h2>
                  <p className="text-xs text-slate-500">Where should we send your fresh dairy order?</p>
                </div>
              </div>

              <div className="space-y-4 p-5 sm:p-6">
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs sm:text-sm font-medium text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <span>{formError}</span>
                  </div>
                )}

                {place.error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 px-4 py-3 text-xs sm:text-sm text-red-700"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="font-semibold">{getErrorMessage(place.error)}</p>
                      {(place.error.response?.data?.errors || []).length > 0 && (
                        <ul className="mt-1 list-disc pl-4 space-y-0.5">
                          {place.error.response.data.errors.map((e, i) => (
                            <li key={i}>{e.message}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}

                {!zonesQ.isPending && zones.length === 0 && (
                  <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm font-medium text-amber-800">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                    <span>We are not taking orders for any area right now. Please check back soon.</span>
                  </div>
                )}

                {/* Full Name & Phone */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="fullName" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                      <input
                        id="fullName"
                        name="fullName"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={form.fullName}
                        onChange={onChange}
                        className={`${inputClass} pl-10`}
                        required
                      />
                    </div>
                    <Err name="shipping.fullName" />
                  </div>

                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Phone number
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="01XXXXXXXXX or +8801XXXXXXXXX"
                        value={form.phone}
                        onChange={onChange}
                        className={`${inputClass} pl-10`}
                        required
                      />
                    </div>
                    <Err name="shipping.phone" />
                  </div>
                </div>

                {/* District & Thana / Area */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="zoneId" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Delivery zone
                    </label>
                    <select
                      id="zoneId"
                      name="zoneId"
                      value={form.zoneId}
                      onChange={onChange}
                      className={`${inputClass} font-medium`}
                      required
                    >
                      <option value="">Select your delivery zone</option>
                      {zones.map((z) => (
                        <option key={z._id} value={z._id}>
                          {z.name}
                          {z.city ? `, ${z.city}` : ""}
                        </option>
                      ))}
                    </select>
                    <Err name="shipping.zoneId" />
                  </div>

                  <div>
                    <label htmlFor="area" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Thana / area
                    </label>
                    <div className="relative">
                      <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#48AD3E]" />
                      {zone?.areas?.length > 0 ? (
                        <select
                          id="area"
                          name="area"
                          value={form.area}
                          onChange={onChange}
                          className={`${inputClass} pl-10 font-medium`}
                          required
                        >
                          <option value="">Select your area</option>
                          {zone.areas.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id="area"
                          name="area"
                          placeholder="e.g. Dhanmondi, Uttara"
                          value={form.area}
                          onChange={onChange}
                          className={`${inputClass} pl-10`}
                          required
                        />
                      )}
                    </div>
                    <Err name="shipping.area" />
                  </div>
                </div>

                {/* Full Address */}
                <div>
                  <label htmlFor="addressLine" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                    Full address
                  </label>
                  <textarea
                    id="addressLine"
                    name="addressLine"
                    rows={2}
                    placeholder="House, road, block, flat number..."
                    value={form.addressLine}
                    onChange={onChange}
                    className={inputClass}
                    required
                  />
                  <Err name="shipping.addressLine" />
                </div>

                {/* Landmark & Note */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="landmark" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Landmark <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <Navigation className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="landmark"
                        name="landmark"
                        placeholder="Nearby mosque, school, market"
                        value={form.landmark}
                        onChange={onChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="note" className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                      Delivery note <span className="font-normal text-slate-400">(optional)</span>
                    </label>
                    <div className="relative">
                      <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="note"
                        name="note"
                        placeholder="Any special instruction"
                        value={form.note}
                        onChange={onChange}
                        className={`${inputClass} pl-10`}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Method Card */}
            <div className="overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
              <div className="flex items-center gap-3 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1F2A8C]/10 text-[#1F2A8C]">
                  <Banknote className="h-4.5 w-4.5 stroke-[2.2]" />
                </div>
                <h2 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">Payment method</h2>
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 rounded-2xl border-2 border-[#48AD3E] bg-[#48AD3E]/8 p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#48AD3E] text-white shadow-xs">
                      <Banknote className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-bold text-[#1F2A8C]">Cash on Delivery (COD)</p>
                      <p className="mt-0.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        You pay in cash when your fresh order arrives. We currently deliver in selected areas of Dhaka.
                      </p>
                    </div>
                  </div>

                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#48AD3E]" />
                </div>
              </div>
            </div>
          </div>

          {/* ================= STICKY ORDER SUMMARY SIDEBAR ================= */}
          <aside className="h-fit overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_10px_32px_rgba(31,42,140,0.05)] lg:sticky lg:top-28">
            <div className="flex items-center justify-between border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1F2A8C] text-white">
                  <Receipt className="h-4 w-4" />
                </div>
                <h2 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">Your order</h2>
              </div>

              {cart?.itemCount > 0 && (
                <span className="rounded-full bg-[#48AD3E]/12 px-2.5 py-0.5 text-xs font-bold text-[#48AD3E]">
                  {cart.itemCount} {cart.itemCount === 1 ? "item" : "items"}
                </span>
              )}
            </div>

            <div className="p-5">
              {cartError && (
                <div className="mb-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{getErrorMessage(cartError)}</span>
                </div>
              )}

              {isPending ? (
                <div className="space-y-3 py-2">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex items-center gap-3 animate-pulse">
                      <div className="h-12 w-12 rounded-lg bg-slate-100" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-3.5 w-3/4 rounded bg-slate-100" />
                        <div className="h-3 w-1/3 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {(cart?.lines || []).map((l) => (
                    <li key={l.variantId} className="flex items-center justify-between gap-3 py-3 first:pt-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-none border border-slate-100 bg-slate-50/60">
                          {l.image ? (
                            <img src={l.image} alt={l.name || ""} className="h-full w-full object-contain rounded-none" />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#48AD3E]/50">
                              <ShoppingBag className="h-5 w-5" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 text-sm">
                          <p className="truncate font-bold text-[#1F2A8C]">{l.name}</p>
                          <p className="text-xs text-slate-500">
                            {l.variantLabel && <span>{l.variantLabel} · </span>}
                            Qty: <b className="text-[#1F2A8C]">{l.quantity}</b>
                          </p>
                          {!l.available && <span className="mt-0.5 block text-xs font-medium text-red-600">{l.issue}</span>}
                        </div>
                      </div>

                      <span className="shrink-0 text-sm font-bold text-[#1F2A8C]">{formatPrice(l.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Cost Breakdown */}
              <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Subtotal</span>
                  <span className="font-semibold text-[#1F2A8C]">{formatPrice(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <Truck className="h-3.5 w-3.5 text-[#48AD3E]" />
                    <span>Delivery</span>
                  </span>
                  <span className={`font-semibold ${free ? "text-[#48AD3E]" : "text-[#1F2A8C]"}`}>
                    {delivery === null ? "Select area" : free ? "Free" : formatPrice(delivery)}
                  </span>
                </div>

                {zone && !free && zone.freeDeliveryAbove > 0 && (
                  <p className="rounded-xl bg-[#F7F4EB] px-3 py-2 text-xs font-medium text-[#1F2A8C]/85">
                    Free delivery above <b className="text-[#48AD3E]">{formatPrice(zone.freeDeliveryAbove)}</b>
                  </p>
                )}

                <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <span className="text-base font-bold text-[#1F2A8C]">Total</span>
                  <span className="text-xl sm:text-2xl outfit-bold text-[#48AD3E]">{formatPrice(total)}</span>
                </div>
              </div>

              {/* Place Order Submit Button */}
              <button
                type="submit"
                disabled={blocked}
                className="group relative mt-5 flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#48AD3E] py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-72 w-72 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                <span className="relative z-10">{place.isPending ? "Placing order..." : "Place order"}</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>

              {cart?.hasIssues && (
                <p className="mt-3 rounded-xl bg-red-50 p-2.5 text-center text-xs font-medium text-red-600">
                  Some items are not available.{" "}
                  <Link to="/cart" className="font-bold underline hover:text-red-800">
                    Fix your cart
                  </Link>
                </p>
              )}

              <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-[#48AD3E]" />
                <span>100% Pure &amp; Hygienically Sealed Dairy</span>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
};

export default Checkout;