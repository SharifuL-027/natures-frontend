import { useState } from "react";
import { Link } from "react-router-dom";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ShoppingBag,
  Package,
  Calendar,
  CreditCard,
  ChevronDown,
  ChevronUp,
  XCircle,
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  Info,
  ArrowRight,
} from "lucide-react";
import { orderApi } from "../../api/endpoints";
import { Empty, ErrorText, Pill, btnOutline } from "./ui";
import { formatDateTime, formatPrice, label } from "../../utils/Format";

const tone = (s) =>
  ({ pending: "amber", delivered: "green", cancelled: "red", returned: "red" })[
    s
  ] || "gray";
const CANCELLABLE = ["pending", "confirmed"]; // same rule as the server

const OrderCard = ({ order }) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const cancel = useMutation({
    mutationFn: () => orderApi.cancel(order._id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["my-orders"] }),
  });

  const onCancel = () => {
    if (window.confirm("Cancel this order?")) cancel.mutate();
  };

  const totalItems = order.items.reduce((n, i) => n + i.quantity, 0);
  const isDelivered = order.status === "delivered";
  const isCancelled =
    order.status === "cancelled" || order.status === "returned";

  return (
    <article
      className={`rounded-3xl border bg-white p-5 sm:p-6 transition-all duration-200 ${
        isCancelled
          ? "border-red-100 shadow-[0_6px_20px_rgba(239,68,68,0.04)]"
          : isDelivered
          ? "border-emerald-100/90 shadow-[0_6px_20px_rgba(31,42,140,0.03)] hover:border-[#48AD3E]/40"
          : "border-emerald-100/90 shadow-[0_6px_24px_rgba(31,42,140,0.035)]"
      }`}
    >
      {/* Top Row: Order Number, Date & Status Pill */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div
            className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
              isDelivered
                ? "bg-[#48AD3E]/12 text-[#48AD3E]"
                : isCancelled
                ? "bg-red-50 text-red-600"
                : "bg-[#1F2A8C]/10 text-[#1F2A8C]"
            }`}
          >
            <Package className="h-5 w-5 stroke-[2.2]" />
          </div>

          <div>
            <p className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">
              {order.orderNumber}
            </p>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5 text-[#48AD3E]" />
              <span>{formatDateTime(order.createdAt)}</span>
            </p>
          </div>
        </div>

        <Pill tone={tone(order.status)}>{label(order.status)}</Pill>
      </div>

      {/* Middle Quick Summary Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F4EB]/85 px-4 py-3 text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-600">
          <span className="font-semibold text-[#1F2A8C]">
            {totalItems} {totalItems === 1 ? "item" : "items"}
          </span>
          <span className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600">
            <CreditCard className="h-3.5 w-3.5 text-[#48AD3E]" />
            {order.payment?.method?.toUpperCase()} ({label(order.payment?.status)})
          </span>
        </div>

        <p className="text-base sm:text-lg outfit-bold text-[#48AD3E]">
          {formatPrice(order.total)}
        </p>
      </div>

      {/* Action Buttons Row */}
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className={`${btnOutline} inline-flex items-center gap-1.5 rounded-full border-slate-200 px-4 py-2 text-xs font-bold text-[#1F2A8C] hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white cursor-pointer`}
        >
          <span>{open ? "Hide details" : "View details"}</span>
          {open ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>

        {CANCELLABLE.includes(order.status) && (
          <button
            type="button"
            onClick={onCancel}
            disabled={cancel.isPending}
            className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50 cursor-pointer"
          >
            <XCircle className="h-3.5 w-3.5" />
            <span>{cancel.isPending ? "Cancelling..." : "Cancel order"}</span>
          </button>
        )}
      </div>

      {/* Expandable Details Drawer */}
      {open && (
        <div className="mt-4 space-y-4 border-t border-emerald-100/80 pt-4 text-sm">
          {/* Items & Delivery Cost Box */}
          <div className="rounded-2xl border border-slate-100 bg-[#F7F4EB]/45 p-4">
            <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-[#1F2A8C]">
              Ordered Items
            </p>
            <ul className="space-y-2">
              {order.items.map((i, idx) => (
                <li
                  key={idx}
                  className="flex items-center justify-between gap-3 text-slate-700"
                >
                  <span>
                    <span className="font-semibold text-[#1F2A8C]">
                      {i.name}
                    </span>{" "}
                    <span className="text-xs text-slate-500">
                      ({i.variantLabel}) × {i.quantity}
                    </span>
                  </span>
                  <span className="font-bold text-[#1F2A8C]">
                    {formatPrice(i.lineTotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2.5 text-xs sm:text-sm text-slate-600">
              <span>Delivery charge</span>
              <span className="font-semibold text-[#1F2A8C]">
                {formatPrice(order.deliveryCharge)}
              </span>
            </div>
          </div>

          {/* Shipping Address Box */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-100/80 bg-white p-3.5 text-xs sm:text-sm text-slate-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#48AD3E]" />
            <div>
              <p className="font-bold text-[#1F2A8C]">Delivery Address</p>
              <p className="mt-0.5 leading-relaxed">
                {order.shippingAddress?.fullName}, {order.shippingAddress?.phone}
                ,{" "}
                {[
                  order.shippingAddress?.addressLine,
                  order.shippingAddress?.area,
                  order.shippingAddress?.district,
                ]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </div>
          </div>

          {/* Status Timeline */}
          <div className="rounded-2xl border border-slate-100 bg-white p-4">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1F2A8C]">
              <Clock className="h-3.5 w-3.5 text-[#48AD3E]" />
              <span>Order Timeline</span>
            </p>
            <ol className="space-y-2.5 border-l-2 border-[#48AD3E]/40 pl-3.5">
              {order.statusHistory.map((h, i) => (
                <li key={i} className="relative text-xs sm:text-sm">
                  <span className="absolute -left-[19px] top-1.5 h-2 w-2 rounded-full bg-[#48AD3E] ring-2 ring-white" />
                  <b className="text-[#1F2A8C]">{label(h.status)}</b>{" "}
                  <span className="text-slate-400">
                    · {formatDateTime(h.at)}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      <div className="mt-2">
        <ErrorText error={cancel.error} />
      </div>
    </article>
  );
};

const MyOrders = () => {
  const [page, setPage] = useState(1);
  const { data, isPending, error } = useQuery({
    queryKey: ["my-orders", page],
    queryFn: () => orderApi.mine({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const orders = data?.orders || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-5">
      {/* ================= TOP HEADER CARD ================= */}
      <div className="rounded-3xl border border-emerald-100/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#48AD3E]/12 text-[#48AD3E]">
              <ShoppingBag className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl outfit-bold text-[#1F2A8C]">My orders</h2>
                {pagination?.total > 0 && (
                  <span className="rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-xs font-bold text-[#1F2A8C]">
                    {pagination.total}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                Track your fresh dairy deliveries and view past purchase receipts.
              </p>
            </div>
          </div>
        </div>

        {/* Guest Order Hint Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl bg-[#F7F4EB] px-4 py-3 text-xs sm:text-[13px] text-[#1F2A8C]/85 leading-relaxed">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#48AD3E]" />
          <p>
            Orders you placed while logged in. Orders placed as a guest can be
            found with Track order.
          </p>
        </div>
      </div>

      <ErrorText error={error} />

      {/* ================= LOADING SKELETON ================= */}
      {isPending && (
        <div className="space-y-3.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-40 animate-pulse rounded-3xl border border-emerald-100/80 bg-white p-5"
            >
              <div className="flex justify-between">
                <div className="h-5 w-1/4 rounded bg-slate-100" />
                <div className="h-5 w-16 rounded-full bg-slate-100" />
              </div>
              <div className="mt-4 h-10 w-full rounded-2xl bg-slate-100" />
              <div className="mt-4 h-8 w-28 rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}
      {!isPending && !error && orders.length === 0 && (
        <div className="rounded-3xl border border-emerald-100/90 bg-white p-8 text-center shadow-2xs">
          <Empty>
            No orders yet.{" "}
            <Link
              to="/products"
              className="inline-flex items-center gap-1 font-bold text-[#48AD3E] hover:underline"
            >
              <span>Start shopping</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Empty>
        </div>
      )}

      {/* ================= ORDERS LIST ================= */}
      <div className="space-y-4">
        {orders.map((o) => (
          <OrderCard key={o._id} order={o} />
        ))}
      </div>

      {/* ================= PAGINATION BAR ================= */}
      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-100/90 bg-white px-4 py-3 text-sm shadow-2xs">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className={`${btnOutline} inline-flex items-center gap-1 rounded-full border-slate-200 px-4 py-1.5 text-xs font-bold text-[#1F2A8C] hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white disabled:opacity-40 cursor-pointer`}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs sm:text-sm font-bold text-[#1F2A8C]">
            Page {pagination.page}{" "}
            <span className="font-medium text-slate-400">
              of {pagination.pages}
            </span>
          </span>

          <button
            type="button"
            disabled={page >= pagination.pages}
            onClick={() => setPage((p) => p + 1)}
            className={`${btnOutline} inline-flex items-center gap-1 rounded-full border-slate-200 px-4 py-1.5 text-xs font-bold text-[#1F2A8C] hover:border-[#1F2A8C] hover:bg-[#1F2A8C] hover:text-white disabled:opacity-40 cursor-pointer`}
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default MyOrders;