import { Printer } from "lucide-react";


const SHOP = {
  name: "Nature's Dairy",
  tagline: "Farm-fresh dairy, delivered",
  logo: "https://res.cloudinary.com/kpuio2i4/image/upload/v1795672744/PNG_01_s1fvuu.png", 
  phone: "8801332544429",
  address: "Ground Floor, Era Tower, 147/D Green Rd, Dhaka-1215, Bangladesh", 
};

// Escape user-provided text before putting it into the invoice HTML
const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const tk = (n) => `৳${Number(n || 0).toLocaleString("en-US")}`;

const dateText = (d) =>
  new Date(d).toLocaleString("en-GB", { timeZone: "Asia/Dhaka", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

const buildInvoiceHtml = (order) => {
  const a = order.shippingAddress || {};
  const address = [a.addressLine, a.area, a.district].filter(Boolean).join(", ");
  // Works for both a full link (https://...) and a file in /public (/logo.png)
  const logoUrl = SHOP.logo ? new URL(SHOP.logo, window.location.origin).href : "";

  const rows = (order.items || [])
    .map(
      (it) => `
      <tr>
        <td>${esc(it.name)}${it.variantLabel ? ` <span class="muted">(${esc(it.variantLabel)})</span>` : ""}</td>
        <td class="c">${esc(it.quantity)}</td>
        <td class="r">${tk(it.price)}</td>
        <td class="r">${tk(it.lineTotal)}</td>
      </tr>`
    )
    .join("");

  const method = String(order.payment?.method || "cod").toUpperCase();
  const payStatus = String(order.payment?.status || "pending").replace(/_/g, " ");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Invoice ${esc(order.orderNumber)}</title>
<style>
  @page { size: A5; margin: 10mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; font-size: 12px; color: #1f2a37; }
  .wrap { max-width: 560px; margin: 0 auto; padding: 8px; }
  .head { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #48ad3e; padding-bottom: 10px; }
  .brand { display: flex; align-items: center; gap: 10px; }
  .brand img { height: 44px; width: auto; }
  .brand b { font-size: 17px; color: #1f2a8c; display: block; }
  .muted { color: #6b7280; }
  .title { text-align: right; }
  .title b { font-size: 20px; letter-spacing: 1px; color: #48ad3e; }
  .meta { display: flex; justify-content: space-between; gap: 16px; margin-top: 14px; }
  .meta p { margin: 2px 0; }
  .label { font-size: 10px; text-transform: uppercase; letter-spacing: .6px; color: #6b7280; margin-bottom: 3px; font-weight: bold; }
  table { width: 100%; border-collapse: collapse; margin-top: 14px; }
  th { background: #f7f4eb; text-align: left; font-size: 10px; text-transform: uppercase; letter-spacing: .5px; padding: 7px 8px; }
  td { padding: 7px 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  .c { text-align: center; } .r { text-align: right; }
  .totals { margin: 12px 0 0 auto; width: 55%; }
  .totals div { display: flex; justify-content: space-between; padding: 3px 0; }
  .totals .grand { border-top: 2px solid #1f2a8c; margin-top: 4px; padding-top: 7px; font-size: 15px; font-weight: bold; color: #1f2a8c; }
  .foot { margin-top: 22px; text-align: center; color: #6b7280; font-size: 11px; border-top: 1px dashed #d1d5db; padding-top: 10px; }
</style>
</head>
<body>
<div class="wrap">
  <div class="head">
    <div class="brand">
      ${logoUrl ? `<img src="${esc(logoUrl)}" alt="" />` : ""}
      <div>
        <b>${esc(SHOP.name)}</b>
        <span class="muted">${esc(SHOP.tagline)}</span>
        ${SHOP.phone ? `<div class="muted">${esc(SHOP.phone)}</div>` : ""}
        ${SHOP.address ? `<div class="muted">${esc(SHOP.address)}</div>` : ""}
      </div>
    </div>
    <div class="title"><b>INVOICE</b></div>
  </div>

  <div class="meta">
    <div>
      <div class="label">Billed to</div>
      <p><b>${esc(a.fullName)}</b></p>
      <p>${esc(a.phone)}</p>
      <p>${esc(address)}</p>
    </div>
    <div style="text-align:right">
      <div class="label">Order</div>
      <p><b>${esc(order.orderNumber)}</b></p>
      <p>${esc(dateText(order.createdAt))}</p>
      <p>${esc(method)} · ${esc(payStatus)}</p>
    </div>
  </div>

  <table>
    <thead><tr><th>Item</th><th class="c">Qty</th><th class="r">Price</th><th class="r">Total</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal</span><span>${tk(order.subtotal)}</span></div>
    <div><span>Delivery</span><span>${Number(order.deliveryCharge) > 0 ? tk(order.deliveryCharge) : "Free"}</span></div>
    ${Number(order.discount) > 0 ? `<div><span>Discount</span><span>-${tk(order.discount)}</span></div>` : ""}
    <div class="grand"><span>Total</span><span>${tk(order.total)}</span></div>
  </div>

  <div class="foot">Thank you for shopping with ${esc(SHOP.name)}!</div>
</div>
</body>
</html>`;
};

// Opens the print dialog for the invoice. The customer can choose "Save as PDF" there.
export const printInvoice = (order) => {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(iframe);

  const win = iframe.contentWindow;
  const doc = win.document;
  doc.open();
  doc.write(buildInvoiceHtml(order));
  doc.close();

  const remove = () => iframe.parentNode && iframe.remove();
  win.onafterprint = remove;
  setTimeout(remove, 120000); // safety net

  const run = () => {
    const img = doc.querySelector("img");
    if (img && img.naturalWidth === 0) img.style.display = "none"; // logo file not found
    win.focus();
    win.print();
  };

  const img = doc.querySelector("img");
  if (img && !img.complete) {
    img.onload = run;
    img.onerror = run;
  } else {
    run();
  }
};

const defaultClass =
  "inline-flex items-center gap-1.5 rounded-full border border-[#1F2A8C] bg-white px-4 py-2 text-xs sm:text-sm font-bold text-[#1F2A8C] transition hover:bg-[#1F2A8C] hover:text-white cursor-pointer";

export const InvoiceButton = ({ order, className = "", children = "Download invoice" }) => (
  <button type="button" onClick={() => printInvoice(order)} className={className || defaultClass}>
    <Printer className="h-4 w-4" />
    <span>{children}</span>
  </button>
);

export default InvoiceButton;