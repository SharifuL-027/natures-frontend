import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  const freq = { daily: "Every day", alternate: "Alternate days", weekly: "Once a week", custom: "Chosen days" }[sch.frequency] || label(sch.frequency);
  const days = sch.daysOfWeek?.length ? ` (${sch.daysOfWeek.map((d) => DAYS[d]).join(", ")})` : "";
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
  const pause = useMutation({ mutationFn: () => subscriptionApi.pause(sub._id, pauseFrom, pauseTo || undefined), onSuccess: refresh });
  const resume = useMutation({ mutationFn: () => subscriptionApi.resume(sub._id), onSuccess: refresh });
  const skip = useMutation({ mutationFn: () => subscriptionApi.skip(sub._id, skipDate), onSuccess: refresh });
  const unskip = useMutation({ mutationFn: (date) => subscriptionApi.unskip(sub._id, date), onSuccess: refresh });
  const cancel = useMutation({ mutationFn: () => subscriptionApi.cancel(sub._id), onSuccess: refresh });

  const error = pause.error || resume.error || skip.error || unskip.error || cancel.error;
  const st = STATUS[sub.status] || { tone: "gray", text: label(sub.status) };
  const isCancelled = sub.status === "cancelled";
  const isPaused = Boolean(sub.pause?.from);
  const today = dhakaDate(0);
  const upcomingSkips = (sub.skipDates || []).map(toDateInput).filter((d) => d >= today).sort();

  const onCancel = () => {
    if (window.confirm("Cancel this subscription? Deliveries stop and unpaid bills are cancelled.")) cancel.mutate();
  };

  return (
    <article className="rounded-2xl border border-emerald-100 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-lg font-bold text-[#1F2A8C]">
            {sub.productName} <span className="text-base font-medium text-slate-500">({sub.variantLabel}) × {sub.quantity}</span>
          </h3>
          <p className="text-sm text-slate-600">{scheduleText(sub.schedule)}</p>
        </div>
        <div className="flex gap-2">
          {isPaused && !isCancelled && <Pill tone="gray">Paused</Pill>}
          <Pill tone={st.tone}>{st.text}</Pill>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
        <div className="flex gap-2"><dt className="text-slate-500">Price each:</dt><dd className="font-medium">{formatPrice(sub.unitPrice)}</dd></div>
        <div className="flex gap-2"><dt className="text-slate-500">Starts:</dt><dd className="font-medium">{formatDay(sub.startDate)}</dd></div>
        <div className="flex gap-2"><dt className="text-slate-500">Next delivery:</dt><dd className="font-medium">{!isCancelled && sub.status === "active" ? formatDay(sub.nextDeliveryDate) : "-"}</dd></div>
        <div className="flex gap-2"><dt className="text-slate-500">Ends:</dt><dd className="font-medium">{sub.endDate ? formatDay(sub.endDate) : "When you cancel"}</dd></div>
        <div className="flex gap-2 sm:col-span-2"><dt className="text-slate-500">Address:</dt><dd className="font-medium">{[sub.deliveryAddress?.addressLine, sub.deliveryAddress?.area].filter(Boolean).join(", ")}</dd></div>
      </dl>

      {sub.status === "pending_payment" && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Pay your first bill to start deliveries. <Link to="/account/invoices" className="font-bold underline">See invoices</Link>
        </p>
      )}

      {isPaused && !isCancelled && (
        <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          Paused from {formatDay(sub.pause.from)}
          {sub.pause.to ? ` to ${formatDay(sub.pause.to)}` : " until you resume"}.
        </p>
      )}

      {upcomingSkips.length > 0 && !isCancelled && (
        <div className="mt-3 text-sm">
          <p className="font-medium text-slate-700">Skipped days</p>
          <ul className="mt-1 flex flex-wrap gap-2">
            {upcomingSkips.map((d) => (
              <li key={d} className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1">
                {formatDay(d)}
                <button type="button" onClick={() => unskip.mutate(d)} disabled={unskip.isPending} className="text-xs font-bold text-red-600 hover:underline">
                  Undo
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {!isCancelled && (
        <div className="mt-4 flex flex-wrap gap-2 border-t pt-4">
          {isPaused ? (
            <button type="button" onClick={() => resume.mutate()} disabled={resume.isPending} className={btnPrimary}>
              Resume deliveries
            </button>
          ) : (
            <button type="button" onClick={() => setPanel(panel === "pause" ? null : "pause")} className={btnOutline}>
              Pause
            </button>
          )}
          <button type="button" onClick={() => setPanel(panel === "skip" ? null : "skip")} className={btnOutline}>
            Skip a day
          </button>
          <button type="button" onClick={onCancel} disabled={cancel.isPending} className="rounded-lg px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50">
            Cancel subscription
          </button>
        </div>
      )}

      {panel === "pause" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            pause.mutate();
          }}
          className="mt-3 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Pause from</label>
            <input type="date" min={dhakaDate(1)} value={pauseFrom} onChange={(e) => setPauseFrom(e.target.value)} className={inputClass} required />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Until (optional)</label>
            <input type="date" min={pauseFrom} value={pauseTo} onChange={(e) => setPauseTo(e.target.value)} className={inputClass} />
          </div>
          <button type="submit" disabled={pause.isPending} className={btnPrimary}>Pause</button>
        </form>
      )}

      {panel === "skip" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            skip.mutate();
          }}
          className="mt-3 flex flex-wrap items-end gap-3 rounded-xl bg-slate-50 p-4"
        >
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Day to skip</label>
            <input type="date" min={dhakaDate(1)} value={skipDate} onChange={(e) => setSkipDate(e.target.value)} className={inputClass} required />
          </div>
          <button type="submit" disabled={skip.isPending} className={btnPrimary}>Skip this day</button>
        </form>
      )}

      {(panel || error) && <p className="mt-2 text-xs text-slate-500">Changes for tomorrow must be made before the cutoff time (usually 10 PM today).</p>}
      <div className="mt-2"><ErrorText error={error} /></div>
    </article>
  );
};

const MySubscriptions = () => {
  const { data, isPending, error } = useQuery({ queryKey: ["my-subscriptions"], queryFn: subscriptionApi.mine });
  const subs = data?.subscriptions || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[#1F2A8C]">My subscriptions</h2>
        <Link to="/subscribe" className={btnPrimary}>+ New subscription</Link>
      </div>

      <ErrorText error={error} />
      {isPending && <p className="text-slate-500">Loading...</p>}
      {!isPending && !error && subs.length === 0 && (
        <Empty>
          You have no subscriptions yet.{" "}
          <Link to="/subscribe" className="font-bold text-[#48AD3E] hover:underline">Start a milk subscription</Link>
        </Empty>
      )}
      {subs.map((s) => <SubscriptionCard key={s._id} sub={s} />)}
    </div>
  );
};

export default MySubscriptions;