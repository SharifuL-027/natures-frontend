import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CalendarSync,
  Plus,
  Milk,
  Clock,
  Tag,
  Calendar,
  Truck,
  CalendarOff,
  MapPin,
  AlertCircle,
  PauseCircle,
  PlayCircle,
  SkipForward,
  XCircle,
  Undo2,
  Info,
  ArrowRight,
} from "lucide-react";
import { subscriptionApi } from "../../api/endpoints";
import { Empty, ErrorText, Pill, btnOutline, btnPrimary, inputClass } from "./ui";
import { dhakaDate, formatDay, formatPrice, label, toDateInput } from "../../utils/Format";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATUS = {
  pending_payment: { tone: "amber", text: "Waiting for payment" },
  active: { tone: "green", text: "Active" },
  cancelled: { tone: "red", text: "Cancelled" },
};

const scheduleText = (sch = {}) => {
  const freq =
    {
      daily: "Every day",
      alternate: "Alternate days",
      weekly: "Once a week",
      custom: "Chosen days",
    }[sch.frequency] || label(sch.frequency);
  const days = sch.daysOfWeek?.length
    ? ` (${sch.daysOfWeek.map((d) => DAYS[d]).join(", ")})`
    : "";
  return `${freq}${days} · ${label(sch.slot)}`;
};

const SubscriptionCard = ({ sub }) => {
  const queryClient = useQueryClient();
  const [panel, setPanel] = useState(null); // "pause" | "skip" | null
  const [pauseFrom, setPauseFrom] = useState(dhakaDate(1));
  const [pauseTo, setPauseTo] = useState("");
  const [skipDate, setSkipDate] = useState(dhakaDate(1));

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["my-subscriptions"] });
    setPanel(null);
  };
  const pause = useMutation({
    mutationFn: () =>
      subscriptionApi.pause(sub._id, pauseFrom, pauseTo || undefined),
    onSuccess: refresh,
  });
  const resume = useMutation({
    mutationFn: () => subscriptionApi.resume(sub._id),
    onSuccess: refresh,
  });
  const skip = useMutation({
    mutationFn: () => subscriptionApi.skip(sub._id, skipDate),
    onSuccess: refresh,
  });
  const unskip = useMutation({
    mutationFn: (date) => subscriptionApi.unskip(sub._id, date),
    onSuccess: refresh,
  });
  const cancel = useMutation({
    mutationFn: () => subscriptionApi.cancel(sub._id),
    onSuccess: refresh,
  });

  const error =
    pause.error || resume.error || skip.error || unskip.error || cancel.error;
  const st = STATUS[sub.status] || { tone: "gray", text: label(sub.status) };
  const isCancelled = sub.status === "cancelled";
  const isActive = sub.status === "active";
  const isPaused = Boolean(sub.pause?.from);
  const today = dhakaDate(0);
  const upcomingSkips = (sub.skipDates || [])
    .map(toDateInput)
    .filter((d) => d >= today)
    .sort();

  const onCancel = () => {
    if (
      window.confirm(
        "Cancel this subscription? Deliveries stop and unpaid bills are cancelled."
      )
    )
      cancel.mutate();
  };

  return (
    <article
      className={`rounded-3xl border bg-white p-5 sm:p-6 transition-all duration-200 ${
        isCancelled
          ? "border-red-100 shadow-[0_6px_20px_rgba(239,68,68,0.04)]"
          : isActive && !isPaused
          ? "border-emerald-100/90 shadow-[0_8px_28px_rgba(31,42,140,0.04)] hover:border-[#48AD3E]/45"
          : "border-emerald-100/90 shadow-[0_6px_22px_rgba(31,42,140,0.035)]"
      }`}
    >
      {/* Top Row: Product Title, Schedule & Status Badges */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
              isActive && !isPaused
                ? "bg-[#48AD3E]/12 text-[#48AD3E]"
                : isCancelled
                ? "bg-red-50 text-red-600"
                : "bg-[#1F2A8C]/10 text-[#1F2A8C]"
            }`}
          >
            <Milk className="h-5 w-5 stroke-[2.2]" />
          </div>

          <div>
            <h3 className="text-lg sm:text-xl outfit-bold text-[#1F2A8C]">
              {sub.productName}{" "}
              <span className="text-sm sm:text-base font-semibold text-slate-500">
                ({sub.variantLabel}) × {sub.quantity}
              </span>
            </h3>
            <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#F7F4EB] px-3 py-0.5 text-xs font-bold text-[#1F2A8C]">
              <Clock className="h-3.5 w-3.5 text-[#48AD3E]" />
              <span>{scheduleText(sub.schedule)}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isPaused && !isCancelled && <Pill tone="gray">Paused</Pill>}
          <Pill tone={st.tone}>{st.text}</Pill>
        </div>
      </div>

      {/* Middle Subscription Metadata Grid */}
      <dl className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-[#F7F4EB]/80 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#48AD3E] shadow-2xs">
            <Tag className="h-4 w-4" />
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Price each
            </dt>
            <dd className="font-bold text-[#1F2A8C]">
              {formatPrice(sub.unitPrice)}
            </dd>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1F2A8C] shadow-2xs">
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Starts
            </dt>
            <dd className="font-bold text-[#1F2A8C]">
              {formatDay(sub.startDate)}
            </dd>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#48AD3E] shadow-2xs">
            <Truck className="h-4 w-4" />
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Next delivery
            </dt>
            <dd className="font-bold text-[#48AD3E]">
              {!isCancelled && sub.status === "active"
                ? formatDay(sub.nextDeliveryDate)
                : "-"}
            </dd>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1F2A8C] shadow-2xs">
            <CalendarOff className="h-4 w-4" />
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Ends
            </dt>
            <dd className="font-bold text-[#1F2A8C]">
              {sub.endDate ? formatDay(sub.endDate) : "When you cancel"}
            </dd>
          </div>
        </div>

        <div className="flex items-start gap-2.5 border-t border-slate-200/70 pt-3 sm:col-span-2 lg:col-span-4">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#48AD3E]" />
          <div className="flex flex-wrap gap-1.5 text-xs sm:text-sm">
            <dt className="font-bold text-[#1F2A8C]">Address:</dt>
            <dd className="font-medium text-slate-600">
              {[sub.deliveryAddress?.addressLine, sub.deliveryAddress?.area]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </div>
        </div>
      </dl>

      {/* Pending Payment Alert */}
      {sub.status === "pending_payment" && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-xs sm:text-sm text-amber-900">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
            <span>Pay your first bill to start deliveries.</span>
          </div>
          <Link
            to="/account/invoices"
            className="shrink-0 font-bold text-[#1F2A8C] underline hover:text-[#48AD3E]"
          >
            See invoices
          </Link>
        </div>
      )}

      {/* Paused Status Notice */}
      {isPaused && !isCancelled && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs sm:text-sm font-medium text-slate-700">
          <PauseCircle className="h-4 w-4 shrink-0 text-[#1F2A8C]" />
          <p>
            Paused from <b>{formatDay(sub.pause.from)}</b>
            {sub.pause.to ? (
              <>
                {" "}
                to <b>{formatDay(sub.pause.to)}</b>
              </>
            ) : (
              " until you resume"
            )}
            .
          </p>
        </div>
      )}

      {/* Upcoming Skipped Days Chips */}
      {upcomingSkips.length > 0 && !isCancelled && (
        <div className="mt-4 rounded-2xl border border-emerald-100/80 bg-white p-3.5 text-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1F2A8C]">
            Skipped days
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {upcomingSkips.map((d) => (
              <li
                key={d}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-[#F7F4EB] px-3 py-1 text-xs font-semibold text-[#1F2A8C]"
              >
                <span>{formatDay(d)}</span>
                <button
                  type="button"
                  onClick={() => unskip.mutate(d)}
                  disabled={unskip.isPending}
                  className="inline-flex items-center gap-0.5 text-xs font-bold text-red-600 hover:underline disabled:opacity-50 cursor-pointer"
                >
                  <Undo2 className="h-3 w-3" />
                  <span>Undo</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons Row */}
      {!isCancelled && (
        <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
          {isPaused ? (
            <button
              type="button"
              onClick={() => resume.mutate()}
              disabled={resume.isPending}
              className={`${btnPrimary} inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E] px-5 py-2 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/25 hover:bg-[#3d9634] disabled:opacity-50 cursor-pointer`}
            >
              <PlayCircle className="h-4 w-4" />
              <span>Resume deliveries</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPanel(panel === "pause" ? null : "pause")}
              className={`${btnOutline} inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                panel === "pause"
                  ? "border-[#1F2A8C] bg-[#1F2A8C] text-white"
                  : "border-slate-200 text-[#1F2A8C] hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white"
              }`}
            >
              <PauseCircle className="h-3.5 w-3.5" />
              <span>Pause</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setPanel(panel === "skip" ? null : "skip")}
            className={`${btnOutline} inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
              panel === "skip"
                ? "border-[#48AD3E] bg-[#48AD3E] text-white"
                : "border-[#48AD3E]/35 text-[#48AD3E] hover:bg-[#48AD3E] hover:text-white"
            }`}
          >
            <SkipForward className="h-3.5 w-3.5" />
            <span>Skip a day</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={cancel.isPending}
            className="ml-auto inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>Cancel subscription</span>
          </button>
        </div>
      )}

      {/* Expandable Pause Form */}
      {panel === "pause" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pause.mutate();
          }}
          className="mt-4 grid gap-3 rounded-2xl border border-emerald-100 bg-[#F7F4EB]/75 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1F2A8C]">
              Pause from
            </label>
            <input
              type="date"
              min={dhakaDate(1)}
              value={pauseFrom}
              onChange={(e) => setPauseFrom(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#1F2A8C]">
              Until (optional)
            </label>
            <input
              type="date"
              min={pauseFrom}
              value={pauseTo}
              onChange={(e) => setPauseTo(e.target.value)}
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={pause.isPending}
            className={`${btnPrimary} inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F2A8C] px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#48AD3E] disabled:opacity-50 cursor-pointer`}
          >
            <PauseCircle className="h-4 w-4" />
            <span>Pause</span>
          </button>
        </form>
      )}

      {/* Expandable Skip Form */}
      {panel === "skip" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            skip.mutate();
          }}
          className="mt-4 flex flex-wrap items-end gap-3 rounded-2xl border border-emerald-100 bg-[#F7F4EB]/75 p-4"
        >
          <div className="min-w-[200px] flex-1 sm:flex-initial">
            <label className="mb-1.5 block text-xs font-bold text-[#1F2A8C]">
              Day to skip
            </label>
            <input
              type="date"
              min={dhakaDate(1)}
              value={skipDate}
              onChange={(e) => setSkipDate(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <button
            type="submit"
            disabled={skip.isPending}
            className={`${btnPrimary} inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E] px-6 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#3d9634] disabled:opacity-50 cursor-pointer`}
          >
            <SkipForward className="h-4 w-4" />
            <span>Skip this day</span>
          </button>
        </form>
      )}

      {/* Cutoff Time Hint */}
      {(panel || error) && (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Info className="h-3.5 w-3.5 shrink-0 text-[#48AD3E]" />
          <span>
            Changes for tomorrow must be made before the cutoff time (usually 10
            PM today).
          </span>
        </p>
      )}
      <div className="mt-2">
        <ErrorText error={error} />
      </div>
    </article>
  );
};

const MySubscriptions = () => {
  const { data, isPending, error } = useQuery({
    queryKey: ["my-subscriptions"],
    queryFn: subscriptionApi.mine,
  });
  const subs = data?.subscriptions || [];

  return (
    <div className="space-y-5">
      {/* ================= TOP HEADER CARD ================= */}
      <div className="rounded-3xl border border-emerald-100/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
              <CalendarSync className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl outfit-bold text-[#1F2A8C]">
                  My subscriptions
                </h2>
                {subs.length > 0 && (
                  <span className="rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-xs font-bold text-[#1F2A8C]">
                    {subs.length}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Manage your recurring morning milk deliveries, pause dates, or
                skip individual days.
              </p>
            </div>
          </div>

          <Link
            to="/subscribe"
            className={`${btnPrimary} inline-flex items-center gap-1.5 rounded-full bg-[#48AD3E] px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-[#48AD3E]/25 hover:bg-[#3d9634]`}
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>New subscription</span>
          </Link>
        </div>
      </div>

      <ErrorText error={error} />

      {/* ================= LOADING SKELETON ================= */}
      {isPending && (
        <div className="space-y-3.5">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-3xl border border-emerald-100/80 bg-white p-5"
            >
              <div className="flex justify-between">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="h-5 w-20 rounded-full bg-slate-100" />
              </div>
              <div className="mt-4 h-16 w-full rounded-2xl bg-slate-100" />
              <div className="mt-4 h-8 w-1/2 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}
      {!isPending && !error && subs.length === 0 && (
        <div className="rounded-3xl border border-emerald-100/90 bg-white p-8 text-center shadow-2xs">
          <Empty>
            You have no subscriptions yet.{" "}
            <Link
              to="/subscribe"
              className="inline-flex items-center gap-1 font-bold text-[#48AD3E] hover:underline"
            >
              <span>Start a milk subscription</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Empty>
        </div>
      )}

      {/* ================= SUBSCRIPTIONS LIST ================= */}
      <div className="space-y-4">
        {subs.map((s) => (
          <SubscriptionCard key={s._id} sub={s} />
        ))}
      </div>
    </div>
  );
};

export default MySubscriptions;