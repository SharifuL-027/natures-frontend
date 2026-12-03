import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { invoiceApi } from "../../api/endpoints";
import { Empty, ErrorText, Pill, btnOutline } from "./ui";
import { formatDateTime, formatDay, formatPrice, label } from "../../utils/Format";
import { PAYMENT_NOTE } from "../../utils/config";

const tone = (s) => ({ paid: "green", unpaid: "amber", overdue: "red" })[s] || "gray";

const MyInvoices = () => {
  const [page, setPage] = useState(1);
  const { data, isPending, error } = useQuery({
    queryKey: ["my-invoices", page],
    queryFn: () => invoiceApi.mine({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });
  const invoices = data?.invoices || [];
  const pagination = data?.pagination;
  const hasDue = invoices.some((i) => i.status === "unpaid" || i.status === "overdue");

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-[#1F2A8C]">Monthly bills</h2>

      {hasDue && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{PAYMENT_NOTE}</p>}

      <ErrorText error={error} />
      {isPending && <p className="text-slate-500">Loading...</p>}
      {!isPending && !error && invoices.length === 0 && <Empty>No bills yet. They appear after you subscribe.</Empty>}

      <div className="space-y-3">
        {invoices.map((inv) => (
          <article key={inv._id} className="rounded-2xl border border-emerald-100 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-bold text-[#1F2A8C]">{inv.invoiceNumber}</p>
                <p className="text-sm text-slate-600">
                  {inv.productName} ({inv.variantLabel}) × {inv.quantity} · {inv.billingMonth}
                </p>
              </div>
              <Pill tone={tone(inv.status)}>{label(inv.status)}</Pill>
            </div>

            <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
              <p className="text-slate-600">{inv.deliveryCount} deliveries · {formatPrice(inv.itemsTotal)}</p>
              <p className="text-slate-600">Delivery charge: {formatPrice(inv.deliveryCharge)}</p>
              <p className="font-bold text-[#1F2A8C]">Total: {formatPrice(inv.total)}</p>
              <p className="text-slate-600">
                {inv.status === "paid"
                  ? `Paid ${formatDateTime(inv.payment?.paidAt)}${inv.payment?.method ? ` (${label(inv.payment.method)})` : ""}`
                  : `Due ${formatDay(inv.dueDate)}`}
              </p>
            </div>
          </article>
        ))}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={btnOutline}>Previous</button>
          <span className="text-slate-600">Page {pagination.page} of {pagination.pages}</span>
          <button type="button" disabled={page >= pagination.pages} onClick={() => setPage((p) => p + 1)} className={btnOutline}>Next</button>
        </div>
      )}
    </div>
  );
};

export default MyInvoices;