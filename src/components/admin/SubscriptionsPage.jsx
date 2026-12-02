import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminSubscriptionApi } from "../../api/admin";
import { Badge, ErrorBox, inputClass } from "./adminUi";
import Pager from "./Pager";
import { formatDate, label } from "./format";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const tone = (s) => ({ active: "green", pending_payment: "amber", cancelled: "red" })[s] || "gray";

const scheduleText = (sch = {}) => {
  const days = sch.daysOfWeek?.length ? ` (${sch.daysOfWeek.map((d) => DAYS[d]).join(", ")})` : "";
  return `${label(sch.frequency)}${days} · ${label(sch.slot)}`;
};

const SubscriptionsPage = () => {
  const [input, setInput] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const params = { page, limit: 10, ...(q && { q }), ...(status && { status }) };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "subscriptions", params],
    queryFn: () => adminSubscriptionApi.list(params),
  });

  const subs = data?.subscriptions || [];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Subscriptions</h1>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setQ(input.trim());
          setPage(1);
        }}
        className="flex flex-wrap gap-2"
      >
        <input
          className={`${inputClass} max-w-xs`}
          placeholder="Name, phone or product"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <select
          className={`${inputClass} max-w-[12rem]`}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending_payment">Pending payment</option>
          <option value="active">Active</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white">Search</button>
      </form>

      <ErrorBox error={error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Schedule</th>
              <th className="px-4 py-3">Start</th>
              <th className="px-4 py-3">Next delivery</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
            )}
            {!isPending && !subs.length && (
              <tr><td colSpan="6" className="px-4 py-8 text-center text-slate-500">No subscriptions found</td></tr>
            )}
            {subs.map((s) => (
              <tr key={s._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{s.deliveryAddress?.fullName}</p>
                  <p className="text-xs text-slate-500">
                    {s.deliveryAddress?.phone} · {s.deliveryAddress?.area}
                  </p>
                </td>
                <td className="px-4 py-3">
                  {s.productName} <span className="text-slate-500">({s.variantLabel}) x{s.quantity}</span>
                </td>
                <td className="px-4 py-3">{scheduleText(s.schedule)}</td>
                <td className="px-4 py-3">{formatDate(s.startDate)}</td>
                <td className="px-4 py-3">{s.status === "active" ? formatDate(s.nextDeliveryDate) : "-"}</td>
                <td className="px-4 py-3">
                  <Badge tone={tone(s.status)}>{label(s.status)}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager pagination={data?.pagination} page={page} setPage={setPage} noun="subscriptions" />
    </div>
  );
};

export default SubscriptionsPage;