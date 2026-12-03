import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  Sparkles,
  CreditCard,
  Phone,
  Calendar,
  X,
  Info,
} from "lucide-react";
import { adminInvoiceApi } from "../../api/admin";
import { Badge, ErrorBox, Field, Modal, inputClass } from "./adminUi";
import Pager from "./Pager";
import { currentMonth, formatDate, label, money } from "./format";

const tone = (s) => ({ paid: "green", unpaid: "amber", overdue: "red" })[s] || "gray";

const PayModal = ({ invoice, onClose }) => {
  const queryClient = useQueryClient();
  const [method, setMethod] = useState("cash");
  const [transactionId, setTransactionId] = useState("");

  const pay = useMutation({
    mutationFn: () =>
      adminInvoiceApi.markPaid(invoice._id, {
        method,
        ...(transactionId.trim() && { transactionId: transactionId.trim() }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
      onClose();
    },
  });

  return (
    <Modal title={`Mark ${invoice.invoiceNumber} as paid`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          pay.mutate();
        }}
        className="space-y-4"
      >
        <ErrorBox error={pay.error} />

        {/* Invoice Summary Highlight Strip */}
        <div className="flex items-center justify-between rounded-lg border border-[#405189]/15 bg-[#F3F6F9] px-4 py-3">
          <div>
            <p className="text-sm font-bold text-[#495057]">
              {invoice.user?.name}
            </p>
            <p className="text-xs text-slate-500">
              Billing Month: <b>{invoice.billingMonth}</b>
            </p>
          </div>
          <div className="text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Amount Due
            </span>
            <span className="text-lg font-bold text-[#0AB39C]">
              {money(invoice.total)}
            </span>
          </div>
        </div>

        <Field label="Payment method">
          <select
            value={method}
            onChange={(e) => setMethod(e.target.value)}
            className={inputClass}
          >
            <option value="cash">Cash</option>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="manual">Other</option>
          </select>
        </Field>

        <Field label="Transaction ID (optional)">
          <input
            value={transactionId}
            onChange={(e) => setTransactionId(e.target.value)}
            placeholder="e.g. TXN98237412"
            className={inputClass}
          />
        </Field>

        <div className="flex items-start gap-2 rounded-lg bg-[#405189]/6 px-3.5 py-2.5 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#405189]" />
          <p>
            If this is the first invoice of a pending subscription, the subscription becomes active automatically.
          </p>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-200 bg-white px-4 py-2 text-xs sm:text-sm font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={pay.isPending}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0AB39C] px-5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[#099885] disabled:opacity-60 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{pay.isPending ? "Saving..." : "Confirm payment"}</span>
          </button>
        </div>
      </form>
    </Modal>
  );
};

const InvoicesPage = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("");
  const [month, setMonth] = useState(currentMonth());
  const [page, setPage] = useState(1);
  const [paying, setPaying] = useState(null);
  const [genResult, setGenResult] = useState(null);

  const params = {
    page,
    limit: 10,
    ...(status && { status }),
    ...(month && { month }),
  };
  const { data, isPending, error } = useQuery({
    queryKey: ["admin", "invoices", params],
    queryFn: () => adminInvoiceApi.list(params),
  });

  const generate = useMutation({
    mutationFn: () => adminInvoiceApi.generate(month ? { month } : {}),
    onSuccess: (res) => {
      setGenResult(res);
      queryClient.invalidateQueries({ queryKey: ["admin", "invoices"] });
    },
  });

  const onGenerate = () => {
    if (
      window.confirm(
        `Generate invoices for ${month || "next month"}? Invoices that already exist are skipped.`
      )
    ) {
      generate.mutate();
    }
  };

  const invoices = data?.invoices || [];
  const totalCount = data?.pagination?.total ?? invoices.length;
  const paidOnPage = invoices.filter((i) => i.status === "paid").length;
  const pendingOnPage = invoices.filter(
    (i) => i.status === "unpaid" || i.status === "overdue"
  ).length;

  return (
    <div className="space-y-6">
      {/* ================= TOP HEADER & GENERATE ACTION ================= */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#495057]">
            Subscription Invoices
          </h2>
          <p className="mt-0.5 text-xs sm:text-[13px] text-slate-400">
            Invoices are created automatically on the 25th for the next month. Use the button to create them by hand for the month selected below.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={generate.isPending}
          className="inline-flex items-center gap-2 rounded-md bg-[#405189] px-4 py-2.5 text-xs sm:text-[13px] font-semibold text-white shadow-xs transition hover:bg-[#32406e] disabled:opacity-60 cursor-pointer"
        >
          <Sparkles className="h-4 w-4 text-[#68D35E]" />
          <span>
            {generate.isPending
              ? "Generating..."
              : "Generate invoices for this month"}
          </span>
        </button>
      </div>

      {/* Generation Result Alert */}
      {genResult && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0AB39C]/30 bg-[#0AB39C]/10 px-4 py-3 text-sm text-[#087F6F]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#0AB39C]" />
            <span>
              <b>Done:</b> {JSON.stringify({ ...genResult, success: undefined })}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setGenResult(null)}
            className="rounded p-1 text-[#0AB39C] hover:bg-[#0AB39C]/15 cursor-pointer"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* ================= VELZON KPI SUMMARY CARDS ================= */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Filtered Invoices
            </span>
            <span className="text-xs font-semibold text-[#405189]">
              {month || "All Months"}
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {totalCount}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Total matching records
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#405189]/12 text-[#405189]">
              <FileText className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Paid (This Page)
            </span>
            <span className="text-xs font-semibold text-[#0AB39C]">
              Settled
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {paidOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Active for daily delivery
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#0AB39C]/12 text-[#0AB39C]">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)] transition hover:-translate-y-0.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Unpaid / Overdue (This Page)
            </span>
            <span className="text-xs font-semibold text-[#D99B26]">
              Pending
            </span>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div>
              <p className="text-2xl sm:text-[26px] font-bold text-[#495057] leading-none">
                {pendingOnPage}
              </p>
              <p className="mt-2 text-xs font-medium text-slate-400">
                Awaiting payment confirmation
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F7B84B]/15 text-[#D99B26]">
              <AlertCircle className="h-5 w-5" />
            </div>
          </div>
        </div>
      </div>

      {/* ================= FILTER BAR CARD ================= */}
      <div className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-end gap-4">
          <Field label="Billing Month" className="w-full sm:w-48">
            <input
              type="month"
              value={month}
              onChange={(e) => {
                setMonth(e.target.value);
                setPage(1);
              }}
              className={inputClass}
            />
          </Field>

          <Field label="Payment Status" className="w-full sm:w-48">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className={inputClass}
            >
              <option value="">All statuses</option>
              <option value="unpaid">Unpaid</option>
              <option value="overdue">Overdue</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </Field>

          {month && (
            <button
              type="button"
              onClick={() => setMonth("")}
              className="mb-1 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#F3F3F9] px-3.5 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-200/70 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              <span>All months</span>
            </button>
          )}
        </div>
      </div>

      <ErrorBox error={error || generate.error} />

      {/* ================= MAIN INVOICES TABLE CARD ================= */}
      <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-white shadow-[0_1px_2px_rgba(56,65,74,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-4">
          <h3 className="text-[15px] font-bold text-[#495057]">
            Billing Records
          </h3>
          <span className="rounded bg-[#F3F3F9] px-2.5 py-1 text-xs font-semibold text-slate-500">
            Showing {invoices.length} of {totalCount}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-[#F3F6F9] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Invoice</th>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5 text-center">Deliveries</th>
                <th className="px-5 py-3.5">Total</th>
                <th className="px-5 py-3.5">Due Date</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isPending &&
                [0, 1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan="8" className="px-5 py-4">
                      <div className="h-9 w-full animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))}

              {!isPending && !invoices.length && (
                <tr>
                  <td
                    colSpan="8"
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    No invoices found for the selected filter.
                  </td>
                </tr>
              )}

              {!isPending &&
                invoices.map((inv) => (
                  <tr
                    key={inv._id}
                    className="transition-colors hover:bg-[#F3F6F9]/60"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-[#405189]">
                        {inv.invoiceNumber}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {inv.billingMonth}
                      </p>
                    </td>

                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#405189]/10 text-xs font-bold text-[#405189]">
                          {inv.user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="font-semibold text-[#495057]">
                            {inv.user?.name}
                          </p>
                          <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-400">
                            <Phone className="h-3 w-3" />
                            {inv.user?.phone}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-[#495057]">
                        {inv.productName}
                      </span>{" "}
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                        {inv.variantLabel} ×{inv.quantity}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-md bg-[#405189]/10 px-2 text-xs font-bold text-[#405189]">
                        {inv.deliveryCount}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 font-bold text-[#495057]">
                      {money(inv.total)}
                    </td>

                    <td className="px-5 py-3.5 text-xs font-medium text-slate-600">
                      {formatDate(inv.dueDate)}
                    </td>

                    <td className="px-5 py-3.5">
                      <Badge tone={tone(inv.status)}>{label(inv.status)}</Badge>
                      {inv.status === "paid" && inv.payment?.method && (
                        <p className="mt-1 text-[11px] font-medium text-slate-400">
                          {label(inv.payment.method)} ·{" "}
                          {formatDate(inv.payment.paidAt)}
                        </p>
                      )}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      {(inv.status === "unpaid" || inv.status === "overdue") && (
                        <button
                          type="button"
                          onClick={() => setPaying(inv)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0AB39C]/12 px-3 py-1.5 text-xs font-bold text-[#0AB39C] transition hover:bg-[#0AB39C] hover:text-white cursor-pointer"
                        >
                          <CreditCard className="h-3.5 w-3.5" />
                          <span>Mark paid</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      <Pager
        pagination={data?.pagination}
        page={page}
        setPage={setPage}
        noun="invoices"
      />

      {paying && <PayModal invoice={paying} onClose={() => setPaying(null)} />}
    </div>
  );
};

export default InvoicesPage;