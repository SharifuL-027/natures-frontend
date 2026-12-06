import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarSync,
  Check,
  CheckCircle2,
  Clock,
  AlertCircle,
  Info,
  MapPin,
  Milk,
  Minus,
  Plus,
  Receipt,
  Sparkles,
  Sunrise,
  Sunset,
  PackageOpen,
} from "lucide-react";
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
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-[#1F2A8C] outline-none transition-all duration-200 focus:border-[#48AD3E] focus:ring-4 focus:ring-[#48AD3E]/15";

const zoneIdOf = (a) => a?.zone?._id || a?.zone || "";
const round2 = (n) => Math.round(n * 100) / 100;

// Changes for tomorrow must be made before 22:00 today, so after that the earliest start is the day after
const defaultStart = () => dhakaDate(dhakaHour() >= 22 ? 2 : 1);

const Card = ({ title, icon: Icon, children }) => (
  <section className="overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
    <div className="flex items-center gap-3 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4 sm:px-6">
      {Icon && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#48AD3E]/12 text-[#48AD3E]">
          <Icon className="h-4.5 w-4.5 stroke-[2.2]" />
        </div>
      )}
      <h2 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">{title}</h2>
    </div>
    <div className="p-5 sm:p-6">{children}</div>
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

  const products = useQuery({
    queryKey: ["subscribable-products"],
    queryFn: () => catalogApi.products({ subscribable: true, limit: 50 }),
  });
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
      <div className="min-h-screen bg-[#F7F4EB]/75 py-12 sm:py-16">
        <div className="mx-auto max-w-xl px-4">
          <div className="rounded-3xl border border-emerald-100/90 bg-white p-6 sm:p-8 text-center shadow-[0_12px_36px_rgba(31,42,140,0.06)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#48AD3E]/15 text-[#48AD3E] ring-8 ring-[#48AD3E]/8">
              <CheckCircle2 className="h-9 w-9 stroke-[2.2]" />
            </div>
            <h1 className="mt-5 text-2xl sm:text-3xl outfit-bold text-[#1F2A8C]">Subscription created</h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 dm-medium">
              It becomes active as soon as your first bill is paid.
            </p>

            <div className="mt-6 rounded-2xl border border-emerald-100 bg-[#F7F4EB]/75 p-5 text-left text-sm">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#48AD3E] shadow-2xs">
                  <Milk className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="font-bold text-[#1F2A8C]">
                    {subscription.productName}{" "}
                    <span className="font-semibold text-slate-500">
                      ({subscription.variantLabel}) × {subscription.quantity}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    First delivery: <b className="text-[#1F2A8C]">{formatDay(subscription.nextDeliveryDate)}</b>
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3.5">
                <p className="flex items-center justify-between">
                  <span className="font-semibold text-slate-600">Invoice {invoice.invoiceNumber}</span>
                  <span className="text-lg outfit-bold text-[#48AD3E]">{formatPrice(invoice.total)}</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {invoice.deliveryCount} deliveries in {invoice.billingMonth}. Due {formatDay(invoice.dueDate)}.
                </p>
              </div>
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/90 p-3.5 text-left text-xs sm:text-sm text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>{PAYMENT_NOTE}</p>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link
                to="/account/subscriptions"
                className="inline-flex items-center gap-2 rounded-full bg-[#48AD3E] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#48AD3E]/25 transition hover:bg-[#3d9634]"
              >
                <span>My subscriptions</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/account/invoices"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-[#1F2A8C] transition hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white"
              >
                <span>My invoices</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Loading / empty ----------
  if (products.isPending) {
    return (
      <div className="min-h-screen bg-[#F7F4EB]/75 py-12">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-5">
          <div className="h-32 animate-pulse rounded-3xl bg-white border border-emerald-100/80" />
          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <div className="h-48 animate-pulse rounded-3xl bg-white border border-emerald-100/80" />
              <div className="h-56 animate-pulse rounded-3xl bg-white border border-emerald-100/80" />
            </div>
            <div className="h-72 animate-pulse rounded-3xl bg-white border border-emerald-100/80" />
          </div>
        </div>
      </div>
    );
  }

  if (!productList.length) {
    return (
      <div className="min-h-screen bg-[#F7F4EB]/75 py-16">
        <div className="mx-auto max-w-xl px-4">
          <div className="rounded-3xl border border-emerald-100/90 bg-white p-8 sm:p-10 text-center shadow-2xs">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F7F4EB] text-[#48AD3E]">
              <PackageOpen className="h-8 w-8 stroke-[1.9]" />
            </div>
            <h1 className="mt-4 text-2xl outfit-bold text-[#1F2A8C]">No subscription products yet</h1>
            <p className="mt-2 text-sm text-slate-600">Please check back soon.</p>
            <Link
              to="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#48AD3E] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#3d9634]"
            >
              <span>Browse products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F4EB]/75 py-8 sm:py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        {/* ================= TOP HEADER BANNER CARD ================= */}
        <div className="relative overflow-hidden rounded-3xl border border-emerald-100/90 bg-white p-6 sm:p-8 shadow-[0_8px_30px_rgba(31,42,140,0.04)]">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#48AD3E]/8 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-14 left-1/3 h-40 w-40 rounded-full bg-[#1F2A8C]/6 blur-2xl" />

          <div className="relative z-10">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F4EB] px-3.5 py-1.5 text-xs sm:text-sm outfit-bold text-[#1F2A8C] transition-colors hover:bg-[#48AD3E] hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5 stroke-[2.4]" />
              <span>Back to website</span>
            </Link>

            <div className="mt-5 flex items-start gap-4">
              <div className="hidden sm:flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
                <CalendarSync className="h-6 w-6 stroke-[2.2]" />
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#48AD3E]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Flexible Morning Delivery</span>
                </div>
                <h1 className="mt-0.5 text-2xl sm:text-3xl outfit-bold text-[#1F2A8C]">Milk subscription</h1>
                <p className="mt-1 text-sm sm:text-[15px] text-slate-600 dm-medium">
                  Fresh milk at your door on the days you choose. You pay at the start of each month.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ================= MAIN 2-COLUMN BUILDER & SUMMARY ================= */}
        {/* A div, not a form: AddressForm has its own form and forms cannot be nested */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_345px]">
          <div className="space-y-6">
            {/* 1. Product & Variant */}
            <Card title="1. What do you want?" icon={Milk}>
              {productList.length > 1 && (
                <div className="mb-4">
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-400">
                    Select Product
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => {
                      const p = productList.find((x) => x._id === e.target.value);
                      setProductId(p._id);
                      setVariantId((p.variants.find((v) => v.stock > 0) || p.variants[0])?._id || "");
                    }}
                    className={`${inputClass} font-semibold`}
                  >
                    {productList.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-400">Choose Size</p>
                <div className="flex flex-wrap gap-2.5">
                  {product?.variants.map((v) => {
                    const active = v._id === variantId;
                    return (
                      <button
                        key={v._id}
                        type="button"
                        onClick={() => setVariantId(v._id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border-2 px-5 py-2 text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-sm shadow-[#48AD3E]/25"
                            : "border-slate-200 bg-white text-[#1F2A8C] hover:border-[#48AD3E]"
                        }`}
                      >
                        {active && <Check className="h-3.5 w-3.5 stroke-[2.8]" />}
                        <span>{v.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F4EB]/75 px-4 py-3">
                <span className="text-sm font-bold text-[#1F2A8C]">Quantity per delivery</span>
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-0.5 shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(q - 1, 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-[#F7F4EB] disabled:opacity-35 cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>
                  <span className="w-9 text-center text-sm font-extrabold text-[#1F2A8C]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(q + 1, 20))}
                    disabled={quantity >= 20}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1F2A8C] transition hover:bg-[#F7F4EB] disabled:opacity-35 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            </Card>

            {/* 2. Schedule */}
            <Card title="2. How often?" icon={Calendar}>
              <div className="grid gap-3 sm:grid-cols-2">
                {FREQUENCIES.map((f) => {
                  const active = frequency === f.value;
                  return (
                    <label
                      key={f.value}
                      className={`flex cursor-pointer items-start justify-between gap-3 rounded-2xl border-2 p-3.5 transition-all ${
                        active
                          ? "border-[#48AD3E] bg-[#48AD3E]/8 shadow-2xs"
                          : "border-slate-200/90 bg-white hover:border-[#48AD3E]/50"
                      }`}
                    >
                      <input
                        type="radio"
                        name="frequency"
                        value={f.value}
                        checked={active}
                        onChange={() => chooseFrequency(f.value)}
                        className="sr-only"
                      />
                      <div>
                        <p className="font-bold text-[#1F2A8C]">{f.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">{f.hint}</p>
                      </div>
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                          active ? "border-[#48AD3E] bg-[#48AD3E] text-white" : "border-slate-300"
                        }`}
                      >
                        {active && <Check className="h-3 w-3 stroke-[3]" />}
                      </span>
                    </label>
                  );
                })}
              </div>

              {(frequency === "weekly" || frequency === "custom") && (
                <div className="mt-4 rounded-2xl bg-[#F7F4EB]/70 p-4">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-[#1F2A8C]">
                    {frequency === "weekly" ? "Select 1 weekday" : "Select delivery days"}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((d, i) => {
                      const on = days.includes(i);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => (frequency === "weekly" ? setDays([i]) : toggleDay(i))}
                          className={`h-10 w-14 rounded-full border-2 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                            on
                              ? "border-[#48AD3E] bg-[#48AD3E] text-white shadow-xs"
                              : "border-slate-200 bg-white text-[#1F2A8C] hover:border-[#48AD3E]"
                          }`}
                        >
                          {d}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
              {fieldErrors.daysOfWeek && <p className="mt-2 text-xs font-medium text-red-600">{fieldErrors.daysOfWeek}</p>}

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">Start date</label>
                  <input
                    type="date"
                    min={dhakaDate(1)}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className={inputClass}
                    required
                  />
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
                    <span>Order for tomorrow before 10 PM today.</span>
                  </p>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs sm:text-sm font-bold text-[#1F2A8C]">
                    End date <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    type="date"
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className={inputClass}
                  />
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-slate-400">
                    <Info className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
                    <span>Leave empty to continue until you cancel.</span>
                  </p>
                </div>
              </div>
            </Card>

            {/* 3. Address + slot */}
            <Card title="3. Where should we deliver?" icon={MapPin}>
              {addressesQ.isPending ? (
                <div className="space-y-2.5">
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                  <div className="h-20 animate-pulse rounded-2xl bg-slate-100" />
                </div>
              ) : addresses.length > 0 && !addingAddress ? (
                <div className="space-y-3">
                  {addresses.map((a) => {
                    const active = a._id === addressId;
                    return (
                      <label
                        key={a._id}
                        className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border-2 p-4 transition-all ${
                          active
                            ? "border-[#48AD3E] bg-[#48AD3E]/8 shadow-2xs"
                            : "border-slate-200/90 bg-white hover:border-[#48AD3E]/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={active}
                          onChange={() => setAddressId(a._id)}
                          className="mt-1 h-4 w-4 accent-[#48AD3E]"
                        />
                        <div className="min-w-0 flex-1 text-sm">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-md bg-[#F7F4EB] px-2 py-0.5 text-xs font-bold text-[#1F2A8C]">
                              {label(a.label)}
                            </span>
                            <b className="text-[#1F2A8C]">{a.fullName}</b>
                            <span className="text-xs font-medium text-slate-500">· {a.phone}</span>
                          </div>
                          <span className="mt-1.5 block text-slate-600 leading-relaxed">
                            {[a.addressLine, a.area, a.zone?.name].filter(Boolean).join(", ")}
                          </span>
                        </div>
                      </label>
                    );
                  })}
                  {addresses.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setAddingAddress(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[#48AD3E]/50 bg-[#F7F4EB]/60 px-4 py-2 text-xs sm:text-sm font-bold text-[#48AD3E] transition hover:bg-[#48AD3E] hover:text-white cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Add a new address</span>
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
                <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 p-3.5 text-xs sm:text-sm text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <p>We do not deliver milk to this address&apos;s zone right now. Please choose another address.</p>
                </div>
              )}

              {zone && (
                <div className="mt-5 border-t border-slate-100 pt-5">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#1F2A8C]">
                    <Clock className="h-4 w-4 text-[#48AD3E]" />
                    <span>Delivery time</span>
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {availableSlots.map((s) => {
                      const active = slot === s;
                      const SlotIcon = s === "morning" ? Sunrise : Sunset;
                      return (
                        <label
                          key={s}
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm transition-all ${
                            active
                              ? "border-[#48AD3E] bg-[#48AD3E]/8 shadow-2xs"
                              : "border-slate-200/90 bg-white hover:border-[#48AD3E]/50"
                          }`}
                        >
                          <input
                            type="radio"
                            name="slot"
                            checked={active}
                            onChange={() => setSlot(s)}
                            className="sr-only"
                          />
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              active ? "bg-[#48AD3E] text-white" : "bg-[#F7F4EB] text-[#1F2A8C]"
                            }`}
                          >
                            <SlotIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <b className="block text-[#1F2A8C]">{label(s)}</b>
                            <span className="block text-xs text-slate-500">{zone.slots[s].window}</span>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}
            </Card>
          </div>

          {/* ================= STICKY ORDER SUMMARY SIDEBAR ================= */}
          <aside className="h-fit overflow-hidden rounded-3xl border border-emerald-100/90 bg-white shadow-[0_10px_32px_rgba(31,42,140,0.05)] lg:sticky lg:top-28">
            <div className="flex items-center gap-2.5 border-b border-emerald-100/80 bg-[#F7F4EB]/70 px-5 py-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#1F2A8C] text-white">
                <Receipt className="h-4 w-4" />
              </div>
              <h2 className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">Summary</h2>
            </div>

            <div className="space-y-4 p-5">
              {product && variant && (
                <div className="rounded-2xl bg-[#F7F4EB]/80 p-3.5 text-sm">
                  <p className="font-bold text-[#1F2A8C]">{product.name}</p>
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    {variant.label} × {quantity} per delivery
                  </p>
                </div>
              )}

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Price each</span>
                  <span className="font-semibold text-[#1F2A8C]">
                    {formatPrice(unitPrice)}
                    {discount > 0 && (
                      <span className="ml-1.5 rounded-full bg-[#48AD3E]/12 px-2 py-0.5 text-[11px] font-bold text-[#48AD3E]">
                        {discount}% off
                      </span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Delivery charge</span>
                  <span className="font-semibold text-[#1F2A8C]">
                    {!zone
                      ? "-"
                      : zone.subscriptionDeliveryCharge > 0
                      ? `${formatPrice(zone.subscriptionDeliveryCharge)} / delivery`
                      : "Free"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between border-t border-slate-100 pt-3">
                  <span className="font-bold text-[#1F2A8C]">Per delivery</span>
                  <span className="text-xl outfit-bold text-[#48AD3E]">{formatPrice(perDelivery)}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-2xl bg-[#F7F4EB]/70 p-3 text-xs text-slate-600 leading-relaxed">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
                <p>
                  Your bill is made for each month: deliveries in that month × the price per delivery. The first month is
                  counted from your start date.
                </p>
              </div>

              {(formError || create.error) && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                  <span>{formError || getErrorMessage(create.error)}</span>
                </div>
              )}

              <button
                type="button"
                onClick={onSubmit}
                disabled={create.isPending || !variant || !address || !zone}
                className="group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-[#48AD3E] py-3.5 text-sm sm:text-base font-bold text-white shadow-lg shadow-[#48AD3E]/25 transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <span className="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/2 h-72 w-72 rounded-full bg-[#1F2A8C] scale-0 transition-transform duration-500 ease-out group-hover:scale-125 pointer-events-none" />
                <span className="relative z-10">{create.isPending ? "Creating..." : "Subscribe"}</span>
                <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Subscribe;