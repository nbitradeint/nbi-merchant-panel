

// Change these to your real business details
const BRAND = {
  name: "nbibd",
  tagline: "Thank you for shopping with us",
  email: "nbitradeint@gmail.com",
  contact: "+8801979636606",
  logo: "/logo.png",
};

export type Seller = {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  role?: string;
};

const esc = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const taka = (v: unknown) => `৳${Number(v ?? 0).toLocaleString("en-IN")}`;

const date = (v?: string) =>
  (v ? new Date(v) : new Date()).toLocaleDateString("en-GB", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export function printInvoice(order: any, seller?: Seller) {
  const address = order.order_id?.shipping_address ?? {};
  const payment = order.order_id?.payment ?? {};
  const paid = payment.status === "PAID";

  // Merchant details from the order (when the API populates merchant_id)
  const m: any = order.merchant ?? (typeof order.merchant_id === "object" ? order.merchant_id : {}) ?? {};

  // Use the passed user only if it is a merchant (or has no role)
  const s: Seller = !seller?.role || seller.role === "merchant" ? seller ?? {} : {};

  const shop: Seller = {
    name: s.name || m.shop_name || m.business_name || m.name,
    phone: s.phone || m.phone || m.mobile,
    email: s.email || m.email,
    address: s.address || (typeof m.address === "string" ? m.address : ""),
  };

  const logoUrl = `${window.location.origin}${BRAND.logo}`;

  const addressLine = [address.line1, address.line2, address.area, address.city, address.district, address.postal_code]
    .filter(Boolean)
    .join(", ");

  const rows = (order.items ?? [])
    .map((item: any, i: number) => {
      const options = (item.selected_options ?? [])
        .map((o: any) => `${o.label}: ${o.value}`)
        .join(", ");
      return `<tr>
        <td>${i + 1}</td>
        <td><b>${esc(item.product_title)}</b><div class="muted">${esc(options)}</div></td>
        <td class="num">${taka(item.unit_price)}</td>
        <td class="num">${esc(item.quantity)}</td>
        <td class="num">${taka(item.line_total)}</td>
      </tr>`;
    })
    .join("");

  // Commission and merchant earning are private, so they are not printed
  const html = `<!doctype html>
<html><head><meta charset="utf-8">
<title>nbibd</title>
<style>
  @page { size: A4; margin: 14mm; }
  * { box-sizing: border-box; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  body { font: 12px/1.5 Arial, "Noto Sans Bengali", sans-serif; color: #111827; }
  .row { display: flex; justify-content: space-between; gap: 16px; }
  header { border-bottom: 3px solid #1d4ed8; padding-bottom: 12px; }
  .logo { height: 52px; max-width: 200px; object-fit: contain; }
  h2 { font-size: 18px; }
  h3 { font-size: 12px; margin-bottom: 4px; color: #1d4ed8; }
  .right { text-align: right; }
  .muted { color: #6b7280; font-size: 11px; }
  .boxes { margin: 16px 0; gap: 10px; }
  .box { flex: 1; min-width: 0; overflow-wrap: anywhere; border: 1px solid #d1d5db; border-radius: 6px; padding: 10px; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #f3f4f6; text-align: left; }
  th, td { padding: 8px; border-bottom: 1px solid #e5e7eb; vertical-align: top; }
  tr { break-inside: avoid; }
  .num { text-align: right; white-space: nowrap; }
  .totals { margin: 12px 0 0 auto; width: 260px; break-inside: avoid; }
  .totals .row { padding: 3px 8px; }
  .grand { border-top: 2px solid #111827; font-size: 15px; font-weight: bold; margin-top: 4px; }
  .due { margin-top: 16px; padding: 12px; border: 2px dashed #111827; text-align: center; font-size: 16px; font-weight: bold; break-inside: avoid; }
  footer { margin-top: 28px; border-top: 1px solid #e5e7eb; padding-top: 10px; text-align: center; }
</style></head>
<body>
  <header class="row">
    <div>
      <img class="logo" src="${esc(logoUrl)}" alt="${esc(BRAND.name)}">
      <div class="muted">Email: ${esc(BRAND.email)}</div>
      <div class="muted">Contact: ${esc(BRAND.contact)}</div>
    </div>
    <div class="right">
      <h2>INVOICE</h2>
      <div><b>${esc(order.sub_order_number)}</b></div>
      <div class="muted">Order: ${esc(order.order_id?.order_number)}</div>
      <div class="muted">Date: ${date(order.order_id?.createdAt ?? order.order_id?.created_at ?? order.createdAt ?? order.created_at)}</div>
    </div>
  </header>

  <div class="row boxes">
    <div class="box">
      <h3>Sold by</h3>
      <b>${esc(shop.name || BRAND.name)}</b><br>
      ${shop.phone ? `Phone: ${esc(shop.phone)}<br>` : ""}
      ${shop.email ? `${esc(shop.email)}<br>` : ""}
      ${esc(shop.address)}
    </div>
    <div class="box">
      <h3>Deliver to</h3>
      <b>${esc(address.recipient_name)}</b><br>
      ${esc(address.phone)}<br>
      ${esc(addressLine)}
    </div>
    <div class="box">
      <h3>Payment</h3>
      Method: <b>${esc(payment.method)}</b><br>
      Status: <b>${paid ? "Paid" : "Not paid"}</b>
    </div>
  </div>

  <table>
    <thead><tr><th>#</th><th>Product</th><th class="num">Price</th><th class="num">Qty</th><th class="num">Amount</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="totals">
    <div class="row"><span>Subtotal</span><span>${taka(order.subtotal)}</span></div>
    <div class="row"><span>Shipping</span><span>${taka(order.shipping_fee)}</span></div>
    <div class="row"><span>Discount</span><span>- ${taka(order.discount_total)}</span></div>
    <div class="row grand"><span>Total</span><span>${taka(order.total)}</span></div>
  </div>

  <div class="due">${paid ? "PAID: do not collect cash" : `Amount to collect: ${taka(order.total)}`}</div>

  <footer>
    <b>${esc(BRAND.tagline)}</b>
    <div class="muted">This is a computer generated invoice.</div>
  </footer>
</body></html>`;

  // Print from a hidden frame so the dashboard itself is not printed
  const frame = document.createElement("iframe");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;";
  frame.onload = () => {
    const win = frame.contentWindow;
    if (!win) return;
    win.onafterprint = () => frame.remove();
    win.focus();
    win.print();
  };
  frame.srcdoc = html;
  document.body.appendChild(frame);
}