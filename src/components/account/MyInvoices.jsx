import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  FileText,
  Calendar,
  Truck,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Receipt,
} from "lucide-react";
import { invoiceApi } from "../../api/endpoints";
import { Empty, ErrorText, Pill, btnOutline } from "./ui";
import {
  formatDateTime,
  formatDay,
  formatPrice,
  label,
} from "../../utils/Format";
import { PAYMENT_NOTE } from "../../utils/config";

const tone = (s) =>
  ({ paid: "green", unpaid: "amber", overdue: "red" })[s] || "gray";

const MyInvoices = () => {
  const [page, setPage] = useState(1);
  const { data, isPending, error } = useQuery({
    queryKey: ["my-invoices", page],
    queryFn: () => invoiceApi.mine({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const invoices = data?.invoices || [];
  const pagination = data?.pagination;
  const hasDue = invoices.some(
    (i) => i.status === "unpaid" || i.status === "overdue"
  );

  return (
    <div className="space-y-5">
      {/* ================= TOP HEADER CARD ================= */}
      <div className="rounded-3xl border border-emerald-100/90 bg-white p-5 sm:p-6 shadow-[0_6px_24px_rgba(31,42,140,0.035)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1F2A8C]/10 text-[#1F2A8C]">
              <FileText className="h-5 w-5 stroke-[2.2]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl outfit-bold text-[#1F2A8C]">
                  Monthly bills
                </h2>
                {pagination?.total > 0 && (
                  <span className="rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-xs font-bold text-[#1F2A8C]">
                    {pagination.total}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                View your monthly milk subscription statements and payment history.
              </p>
            </div>
          </div>
        </div>

        {/* Due Payment Notice Banner */}
        {hasDue && (
          <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/90 px-4 py-3 text-xs sm:text-[13px] font-medium text-amber-900 leading-relaxed">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>{PAYMENT_NOTE}</p>
          </div>
        )}
      </div>

      <ErrorText error={error} />

      {/* ================= LOADING SKELETON ================= */}
      {isPending && (
        <div className="space-y-3.5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-3xl border border-emerald-100/80 bg-white p-5"
            >
              <div className="flex justify-between">
                <div className="h-5 w-1/4 rounded bg-slate-100" />
                <div className="h-5 w-16 rounded-full bg-slate-100" />
              </div>
              <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
              <div className="mt-5 h-8 w-full rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      )}

      {/* ================= EMPTY STATE ================= */}
      {!isPending && !error && invoices.length === 0 && (
        <div className="rounded-3xl border border-emerald-100/90 bg-white p-8 text-center shadow-2xs">
          <Empty>No bills yet. They appear after you subscribe.</Empty>
        </div>
      )}

      {/* ================= INVOICES LIST ================= */}
      <div className="space-y-4">
        {invoices.map((inv) => {
          const isPaid = inv.status === "paid";
          const isOverdue = inv.status === "overdue";

          return (
            <article
              key={inv._id}
              className={`rounded-3xl border bg-white p-5 sm:p-6 transition-all duration-200 ${
                isOverdue
                  ? "border-red-200 shadow-[0_8px_24px_rgba(239,68,68,0.06)]"
                  : isPaid
                  ? "border-emerald-100/90 shadow-[0_6px_20px_rgba(31,42,140,0.03)] hover:border-[#48AD3E]/40"
                  : "border-amber-200/80 shadow-[0_6px_20px_rgba(245,158,11,0.05)]"
              }`}
            >
              {/* Top Row: Invoice Number, Product Info & Status Pill */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <div
                    className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                      isPaid
                        ? "bg-[#48AD3E]/12 text-[#48AD3E]"
                        : isOverdue
                        ? "bg-red-50 text-red-600"
                        : "bg-amber-50 text-amber-600"
                    }`}
                  >
                    <Receipt className="h-5 w-5 stroke-[2.2]" />
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-base sm:text-lg outfit-bold text-[#1F2A8C]">
                        {inv.invoiceNumber}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F4EB] px-2.5 py-0.5 text-xs font-bold text-[#1F2A8C]">
                        <Calendar className="h-3 w-3 text-[#48AD3E]" />
                        {inv.billingMonth}
                      </span>
                    </div>

                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {inv.productName}{" "}
                      <span className="text-slate-400">
                        ({inv.variantLabel}) × {inv.quantity}
                      </span>
                    </p>
                  </div>
                </div>

                <Pill tone={tone(inv.status)}>{label(inv.status)}</Pill>
              </div>

              {/* Middle Breakdown Strip */}
              <div className="mt-4 grid grid-cols-1 gap-3 rounded-2xl bg-[#F7F4EB]/80 p-4 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1F2A8C] shadow-2xs">
                    <Truck className="h-4 w-4 text-[#48AD3E]" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Deliveries ({inv.deliveryCount})
                    </p>
                    <p className="font-bold text-[#1F2A8C]">
                      {formatPrice(inv.itemsTotal)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#1F2A8C] shadow-2xs">
                    <CreditCard className="h-4 w-4 text-[#1F2A8C]" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                      Delivery Charge
                    </p>
                    <p className="font-bold text-[#1F2A8C]">
                      {formatPrice(inv.deliveryCharge)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end border-t border-slate-200/70 pt-2.5 sm:border-t-0 sm:pt-0">
                  <div className="sm:text-right">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      Total Bill
                    </p>
                    <p className="text-lg sm:text-xl outfit-bold text-[#48AD3E]">
                      {formatPrice(inv.total)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Bottom Payment / Due Date Footer */}
              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-[13px]">
                {isPaid ? (
                  <p className="inline-flex items-center gap-1.5 font-semibold text-[#48AD3E]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>
                      Paid {formatDateTime(inv.payment?.paidAt)}
                      {inv.payment?.method
                        ? ` (${label(inv.payment.method)})`
                        : ""}
                    </span>
                  </p>
                ) : (
                  <p
                    className={`inline-flex items-center gap-1.5 font-semibold ${
                      isOverdue ? "text-red-600" : "text-amber-700"
                    }`}
                  >
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>Due {formatDay(inv.dueDate)}</span>
                  </p>
                )}
              </div>
            </article>
          );
        })}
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

export default MyInvoices;