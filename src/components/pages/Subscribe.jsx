import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { catalogApi, subscriptionApi, userApi, zoneApi } from "../../api/endpoints";
import { getErrorMessage, getFieldErrors } from "../../api/axios";
import { useAuth } from "../../store/authStore";
import AddressForm from "../shared/AddressForm";
import { PAYMENT_NOTE } from "../../utils/config";
import { dhakaDate, dhakaHour, formatDay, formatPrice, label } from "../../utils/Format";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FREQUENCIES = [
  { value: "daily", title: "Every day", hint: "Delivered every single day" },
  { value: "alternate", title: "Alternate days", hint: "Every second day" },
  { value: "weekly", title: "Once a week", hint: "Pick one day" },
  { value: "custom", title: "Choose days", hint: "Pick any weekdays" },
];

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 outline-none transition focus:border-[#48AD3E] focus:ring-2 focus:ring-[#48AD3E]/20";

const zoneIdOf = (a) => a?.zone?._id || a?.zone || "";
const round2 = (n) => Math.round(n * 100) / 100;

// Changes for tomorrow must be made before 22:00 today, so after that the earliest start is the day after
const defaultStart = () => dhakaDate(dhakaHour() >= 22 ? 2 : 1);

const Card = ({ title, children }) => (
  <section className="rounded-2xl border border-emerald-100 bg-white p-5 sm:p-6">
    <h2 className="mb-4 font-bold text-[#1F2A8C]">{title}</h2>
    {children}
  </section>
);

const Subscribe = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();

  const [productId, setProductId] = useState("");
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [frequency, setFrequency] = useState("daily");
  const [days, setDays] = useState([]);
  const [slot, setSlot] = useState("morning");
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState("");
  const [addressId, setAddressId] = useState("");
  const [addingAddress, setAddingAddress] = useState(false);
  const [formError, setFormError] = useState("");

  const products = useQuery({ queryKey: ["subscribable-products"], queryFn: () => catalogApi.products({ subscribable: true, limit: 50 }) });
  const addressesQ = useQuery({ queryKey: ["addresses"], queryFn: userApi.addresses });
  const zonesQ = useQuery({ queryKey: ["zones"], queryFn: zoneApi.list });

  const productList = products.data?.products || [];
  const addresses = addressesQ.data?.addresses || [];
  const zones = zonesQ.data?.zones || [];

  // Pick the product from ?product=slug (and ?variant=id) once the list is loaded
  useEffect(() => {
    if (!productList.length || productId) return;
    const wanted = productList.find((p) => p.slug === params.get("product")) || productList[0];
    setProductId(wanted._id);
    const wantedVariant = wanted.variants.find((v) => v._id === params.get("variant"));
    setVariantId((wantedVariant || wanted.variants.find((v) => v.stock > 0) || wanted.variants[0])?._id || "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productList.length]);

  // Pick the default saved address
  useEffect(() => {
    if (addressId || !addresses.length) return;
    setAddressId((addresses.find((a) => a.isDefault) || addresses[0])._id);
  }, [addresses, addressId]);

  const product = productList.find((p) => p._id === productId);
  const variant = product?.variants.find((v) => v._id === variantId);
  const address = addresses.find((a) => a._id === addressId);
  const zone = zones.find((z) => z._id === zoneIdOf(address)); // only active zones are in the list

  const availableSlots = useMemo(() => ["morning", "evening"].filter((s) => zone?.slots?.[s]?.enabled), [zone]);
  useEffect(() => {
    if (zone && availableSlots.length && !availableSlots.includes(slot)) setSlot(availableSlots[0]);
  }, [zone, availableSlots, slot]);

  const discount = product?.subscriptionDiscountPercent || 0;
  const unitPrice = variant ? round2(variant.price * (1 - discount / 100)) : 0;
  const perDelivery = unitPrice * quantity + (zone?.subscriptionDeliveryCharge || 0);

  const create = useMutation({
    mutationFn: (body) => subscriptionApi.create(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["my-invoices"] });
    },
  });

  const addAddress = useMutation({
    mutationFn: (body) => userApi.addAddress(body),
    onSuccess: ({ address }) => {
      queryClient.invalidateQueries({ queryKey: ["addresses"] });
      setAddressId(address._id);
      setAddingAddress(false);
    },
  });

  const toggleDay = (d) => setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  const chooseFrequency = (value) => {
    setFrequency(value);
    setDays([]);
  };

  const onSubmit = (e) => {
    e?.preventDefault();
    setFormError("");
    if (!variant) return setFormError("Please choose a size");
    if (!address) return setFormError("Please add a delivery address");
    if (!zone) return setFormError("We do not deliver milk to this address's zone");
    if (frequency === "weekly" && days.length !== 1) return setFormError("Please pick one weekday");
    if (frequency === "custom" && days.length < 1) return setFormError("Please pick at least one weekday");
    if (endDate && endDate < startDate) return setFormError("End date cannot be before the start date");

    create.mutate({
      productId: product._id,
      variantId: variant._id,
      quantity,
      frequency,
      ...((frequency === "weekly" || frequency === "custom") && { daysOfWeek: days }),
      slot,
      startDate,
      ...(endDate && { endDate }),
      addressId: address._id,
    });
  };

  const fieldErrors = getFieldErrors(create.error || {});

  // ---------- Success ----------
  if (create.isSuccess) {
    const { subscription, invoice } = create.data;
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-[#48AD3E]">✓</div>
        <h1 className="mt-4 text-3xl font-bold text-[#1F2A8C]">Subscription created</h1>
        <p className="mt-2 text-slate-600">It becomes active as soon as your first bill is paid.</p>

        <div className="mt-6 rounded-2xl border border-emerald-100 bg-white p-5 text-left text-sm">
          <p className="font-bold text-[#1F2A8C]">
            {subscription.productName} ({subscription.variantLabel}) × {subscription.quantity}
          </p>
          <p className="mt-1 text-slate-600">First delivery: {formatDay(subscription.nextDeliveryDate)}</p>
          <div className="mt-4 border-t pt-4">
            <p className="flex justify-between">
              <span className="text-slate-600">Invoice {invoice.invoiceNumber}</span>
              <span className="font-bold">{formatPrice(invoice.total)}</span>
            </p>
            <p className="mt-1 text-slate-500">
              {invoice.deliveryCount} deliveries in {invoice.billingMonth}. Due {formatDay(invoice.dueDate)}.
            </p>
          </div>
        </div>

        <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{PAYMENT_NOTE}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/account/subscriptions" className="rounded-lg bg-[#48AD3E] px-5 py-2.5 font-semibold text-white hover:bg-[#3d9634]">
            My subscriptions
          </Link>
          <Link to="/account/invoices" className="rounded-lg border border-[#48AD3E] px-5 py-2.5 font-semibold text-[#48AD3E] hover:bg-emerald-50">
            My invoices
          </Link>
        </div>
      </div>
    );
  }

  // ---------- Loading / empty ----------
  if (products.isPending) return <p className="py-20 text-center text-slate-500">Loading...</p>;
  if (!productList.length) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#1F2A8C]">No subscription products yet</h1>
        <p className="mt-2 text-slate-600">Please check back soon.</p>
        <Link to="/products" className="mt-5 inline-block font-semibold text-[#48AD3E] hover:underline">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Back to the main website */}
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#1F2A8C] transition-colors hover:text-[#48AD3E]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to website
      </Link>

      <h1 className="text-3xl font-bold text-[#1F2A8C]">Milk subscription</h1>
      <p className="mt-1 text-slate-600">Fresh milk at your door on the days you choose. You pay at the start of each month.</p>

      {/* A div, not a form: AddressForm has its own form and forms cannot be nested */}
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_330px]">
        <div className="space-y-6">
          {/* Product */}
          <Card title="1. What do you want?">
            {productList.length > 1 && (
              <select
                value={productId}
                onChange={(e) => {
                  const p = productList.find((x) => x._id === e.target.value);
                  setProductId(p._id);
                  setVariantId((p.variants.find((v) => v.stock > 0) || p.variants[0])?._id || "");
                }}
                className={`${inputClass} mb-4`}
              >
                {productList.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}

            <div className="flex flex-wrap gap-2.5">
              {product?.variants.map((v) => (
                <button
                  key={v._id}
                  type="button"
                  onClick={() => setVariantId(v._id)}
                  className={`rounded-full border-2 px-5 py-2 text-sm font-bold transition ${
                    v._id === variantId ? "border-[#48AD3E] bg-[#48AD3E] text-white" : "border-slate-200 text-[#1F2A8C] hover:border-[#48AD3E]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-sm font-medium text-slate-700">Quantity per delivery</span>
              <div className="flex items-center rounded-lg border border-slate-300">
                <button type="button" onClick={() => setQuantity((q) => Math.max(q - 1, 1))} disabled={quantity <= 1} className="h-9 w-9 text-lg disabled:opacity-40">
                  −
                </button>
                <span className="w-8 text-center text-sm font-semibold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => Math.min(q + 1, 20))} disabled={quantity >= 20} className="h-9 w-9 text-lg disabled:opacity-40">
                  +
                </button>
              </div>
            </div>
          </Card>

          {/* Schedule */}
          <Card title="2. How often?">
            <div className="grid gap-3 sm:grid-cols-2">
              {FREQUENCIES.map((f) => (
                <label
                  key={f.value}
                  className={`cursor-pointer rounded-xl border-2 p-3 transition ${frequency === f.value ? "border-[#48AD3E] bg-emerald-50" : "border-slate-200 hover:border-[#48AD3E]"}`}
                >
                  <input type="radio" name="frequency" value={f.value} checked={frequency === f.value} onChange={() => chooseFrequency(f.value)} className="sr-only" />
                  <p className="font-bold text-[#1F2A8C]">{f.title}</p>
                  <p className="text-xs text-slate-500">{f.hint}</p>
                </label>
              ))}
            </div>

            {(frequency === "weekly" || frequency === "custom") && (
              <div className="mt-4 flex flex-wrap gap-2">
                {DAYS.map((d, i) => {
                  const on = days.includes(i);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => (frequency === "weekly" ? setDays([i]) : toggleDay(i))}
                      className={`h-10 w-14 rounded-lg border-2 text-sm font-bold transition ${on ? "border-[#48AD3E] bg-[#48AD3E] text-white" : "border-slate-200 text-[#1F2A8C] hover:border-[#48AD3E]"}`}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            )}
            {fieldErrors.daysOfWeek && <p className="mt-2 text-xs text-red-600">{fieldErrors.daysOfWeek}</p>}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">Start date</label>
                <input type="date" min={dhakaDate(1)} value={startDate} onChange={(e) => setStartDate(e.target.value)} className={inputClass} required />
                <p className="mt-1 text-xs text-slate-500">Order for tomorrow before 10 PM today.</p>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  End date <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input type="date" min={startDate} value={endDate} onChange={(e) => setEndDate(e.target.value)} className={inputClass} />
                <p className="mt-1 text-xs text-slate-500">Leave empty to continue until you cancel.</p>
              </div>
            </div>
          </Card>

          {/* Address + slot */}
          <Card title="3. Where should we deliver?">
            {addressesQ.isPending ? (
              <p className="text-sm text-slate-500">Loading...</p>
            ) : addresses.length > 0 && !addingAddress ? (
              <div className="space-y-3">
                {addresses.map((a) => (
                  <label
                    key={a._id}
                    className={`flex cursor-pointer gap-3 rounded-xl border-2 p-3 transition ${a._id === addressId ? "border-[#48AD3E] bg-emerald-50" : "border-slate-200 hover:border-[#48AD3E]"}`}
                  >
                    <input type="radio" name="address" checked={a._id === addressId} onChange={() => setAddressId(a._id)} className="mt-1 accent-[#48AD3E]" />
                    <span className="text-sm">
                      <b className="text-[#1F2A8C]">
                        {label(a.label)} · {a.fullName}
                      </b>
                      <span className="block text-slate-600">{[a.addressLine, a.area, a.zone?.name].filter(Boolean).join(", ")}</span>
                      <span className="block text-slate-500">{a.phone}</span>
                    </span>
                  </label>
                ))}
                {addresses.length < 5 && (
                  <button type="button" onClick={() => setAddingAddress(true)} className="text-sm font-semibold text-[#48AD3E] hover:underline">
                    + Add a new address
                  </button>
                )}
              </div>
            ) : (
              <AddressForm
                defaultName={user?.name}
                defaultPhone={user?.phone}
                saving={addAddress.isPending}
                error={addAddress.error}
                onSubmit={(body) => addAddress.mutate({ ...body, isDefault: body.isDefault || addresses.length === 0 })}
                onCancel={addresses.length > 0 ? () => setAddingAddress(false) : undefined}
              />
            )}

            {address && !zone && !zonesQ.isPending && (
              <p className="mt-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                We do not deliver milk to this address&apos;s zone right now. Please choose another address.
              </p>
            )}

            {zone && (
              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-slate-700">Delivery time</p>
                <div className="flex flex-wrap gap-3">
                  {availableSlots.map((s) => (
                    <label
                      key={s}
                      className={`cursor-pointer rounded-xl border-2 px-4 py-2 text-sm transition ${slot === s ? "border-[#48AD3E] bg-emerald-50" : "border-slate-200 hover:border-[#48AD3E]"}`}
                    >
                      <input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} className="sr-only" />
                      <b className="text-[#1F2A8C]">{label(s)}</b>
                      <span className="block text-xs text-slate-500">{zone.slots[s].window}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Summary */}
        <aside className="h-fit space-y-3 rounded-2xl border border-emerald-100 bg-white p-5 lg:sticky lg:top-32">
          <h2 className="font-bold text-[#1F2A8C]">Summary</h2>
          {product && variant && (
            <p className="text-sm">
              {product.name} <span className="text-slate-500">({variant.label})</span> × {quantity}
            </p>
          )}
          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Price each</span>
              <span>
                {formatPrice(unitPrice)}
                {discount > 0 && <span className="ml-1 text-xs text-[#48AD3E]">({discount}% off)</span>}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Delivery charge</span>
              <span>{!zone ? "-" : zone.subscriptionDeliveryCharge > 0 ? `${formatPrice(zone.subscriptionDeliveryCharge)} / delivery` : "Free"}</span>
            </div>
            <div className="flex justify-between border-t pt-2 font-bold text-[#1F2A8C]">
              <span>Per delivery</span>
              <span>{formatPrice(perDelivery)}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500">
            Your bill is made for each month: deliveries in that month × the price per delivery. The first month is counted
            from your start date.
          </p>

          {(formError || create.error) && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {formError || getErrorMessage(create.error)}
            </div>
          )}

          <button
            type="button"
            onClick={onSubmit}
            disabled={create.isPending || !variant || !address || !zone}
            className="w-full rounded-lg bg-[#48AD3E] py-3 font-bold text-white transition hover:bg-[#3d9634] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {create.isPending ? "Creating..." : "Subscribe"}
          </button>
        </aside>
      </div>
    </div>
  );
};

export default Subscribe;