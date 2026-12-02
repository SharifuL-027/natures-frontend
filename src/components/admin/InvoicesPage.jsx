import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
      adminInvoiceApi.markPaid(invoice._id, { method, ...(transactionId.trim() && { transactionId: transactionId.trim() }) }),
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
        <p className="text-sm">
          {invoice.user?.name} · <b>{money(invoice.total)}</b> for {invoice.billingMonth}
        </p>
        <Field label="Payment method">
          <select value={method} onChange={(e) => setMethod(e.target.value)} className={inputClass}>
            <option value="cash">Cash</option>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="manual">Other</option>
          </select>
        </Field>
        <Field label="Transaction ID (optional)">
          <input value={transactionId} onChange={(e) => setTransactionId(e.target.value)} className={inputClass} />
        </Field>
        <p className="text-xs text-slate-500">
          If this is the first invoice of a pending subscription, the subscription becomes active.
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-lg border px-5 py-2 text-sm font-medium">
            Cancel
          </button>
          <button
            type="submit"
            disabled={pay.isPending}
            className="rounded-lg bg-green-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pay.isPending ? "Saving..." : "Confirm payment"}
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

  const params = { page, limit: 10, ...(status && { status }), ...(month && { month }) };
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
    if (window.confirm(`Generate invoices for ${month || "next month"}? Invoices that already exist are skipped.`)) {
      generate.mutate();
    }
  };

  const invoices = data?.invoices || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Subscription invoices</h1>
        <button
          type="button"
          onClick={onGenerate}
          disabled={generate.isPending}
          className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-white disabled:opacity-60"
        >
          {generate.isPending ? "Generating..." : "Generate invoices for this month"}
        </button>
      </div>

      <p className="text-sm text-slate-500">
        Invoices are created automatically on the 25th for the next month. Use the button to create them by hand for the
        month selected below.
      </p>

      {genResult && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-sm text-green-800">
          Done: {JSON.stringify({ ...genResult, success: undefined })}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <input
          type="month"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} max-w-[12rem]`}
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className={`${inputClass} max-w-[12rem]`}
        >
          <option value="">All statuses</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
          <option value="paid">Paid</option>
          <option value="cancelled">Cancelled</option>
        </select>
        {month && (
          <button type="button" onClick={() => setMonth("")} className="text-sm text-slate-600 hover:underline">
            All months
          </button>
        )}
      </div>

      <ErrorBox error={error || generate.error} />

      <div className="overflow-x-auto rounded-xl border bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Invoice</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Deliveries</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Due</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right"></th>
            </tr>
          </thead>
          <tbody>
            {isPending && (
              <tr><td colSpan="8" className="px-4 py-8 text-center text-slate-500">Loading...</td></tr>
            )}
            {!isPending && !invoices.length && (
              <tr><td colSpan="8" className="px-4 py-8 text-center text-slate-500">No invoices found</td></tr>
            )}
            {invoices.map((inv) => (
              <tr key={inv._id} className="border-b last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{inv.invoiceNumber}</p>
                  <p className="text-xs text-slate-500">{inv.billingMonth}</p>
                </td>
                <td className="px-4 py-3">
                  <p>{inv.user?.name}</p>
                  <p className="text-xs text-slate-500">{inv.user?.phone}</p>
                </td>
                <td className="px-4 py-3">
                  {inv.productName} <span className="text-slate-500">({inv.variantLabel}) x{inv.quantity}</span>
                </td>
                <td className="px-4 py-3">{inv.deliveryCount}</td>
                <td className="px-4 py-3">{money(inv.total)}</td>
                <td className="px-4 py-3">{formatDate(inv.dueDate)}</td>
                <td className="px-4 py-3">
                  <Badge tone={tone(inv.status)}>{label(inv.status)}</Badge>
                  {inv.status === "paid" && inv.payment?.method && (
                    <p className="mt-1 text-xs text-slate-500">
                      {label(inv.payment.method)} · {formatDate(inv.payment.paidAt)}
                    </p>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  {(inv.status === "unpaid" || inv.status === "overdue") && (
                    <button type="button" onClick={() => setPaying(inv)} className="font-medium text-green-700 hover:underline">
                      Mark paid
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pager pagination={data?.pagination} page={page} setPage={setPage} noun="invoices" />

      {paying && <PayModal invoice={paying} onClose={() => setPaying(null)} />}
    </div>
  );
};

export default InvoicesPage;