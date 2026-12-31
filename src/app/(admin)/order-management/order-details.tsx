"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Thumb } from "@/components/ui/thumb";
import { Printer, X } from "lucide-react";
import { printInvoice, type Seller } from "./print-invoice";

// Allowed next steps. The backend must enforce the same rules.
export const NEXT_STATUS: Record<string, string[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
};

export const label = (s: string) => s.replace(/_/g, " ").toLowerCase();

export function OrderDetails({
  order,
  onClose,
  onUpdate,
  sellerInfo = null,
}: {
  order: any;
  onClose: () => void;
  onUpdate: (id: string, status: string, note: string) => Promise<boolean>;
  sellerInfo?: Seller | null;
}) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const address = order.order_id?.shipping_address ?? {};
  const payment = order.order_id?.payment ?? {};
  const next = NEXT_STATUS[order.status] ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const change = async (status: string) => {
    if (status === "CANCELLED" && !note.trim()) {
      toast.error("Write a reason before cancelling");
      return;
    }
    setBusy(true);
    if (await onUpdate(order._id, status, note.trim())) setNote("");
    setBusy(false);
  };

  const money: [string, number][] = [
    ["Subtotal", order.subtotal],
    ["Shipping", order.shipping_fee],
    ["Discount", order.discount_total],
    ["Commission", order.commission_amount],
    ["Your earning", order.merchant_earning],
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#090d16]/60" onClick={onClose}>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Order ${order.sub_order_number}`}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-xl flex-col bg-surface shadow-2xl"
      >
        <header className="flex items-start justify-between gap-3 bg-[#090d16] p-5 text-white">
          <div>
            <p className="font-mono text-sm font-semibold">{order.sub_order_number}</p>
            <p className="text-xs text-slate-400">
              {order.order_id?.order_number} · <span className="capitalize">{label(order.status)}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            {order.status !== "CANCELLED" && (
              <button
                type="button"
                onClick={() => printInvoice(order, sellerInfo ?? undefined)}
                className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-[#090d16] hover:bg-slate-200"
              >
                <Printer size={14} /> Print invoice
              </button>
            )}
            <button type="button" autoFocus onClick={onClose} aria-label="Close" className="cursor-pointer rounded-full p-1.5 hover:bg-white/10">
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-sm">
          <section className="rounded-2xl border border-line p-4">
            <h3 className="mb-1 font-semibold text-ink">Delivery</h3>
            <p className="text-ink">{address.recipient_name} · {address.phone}</p>
            <p className="text-muted">
              {[address.line1, address.line2, address.area, address.city, address.district, address.postal_code]
                .filter(Boolean)
                .join(", ")}
            </p>
            <p className="mt-2 text-muted">Payment: {payment.method} ({label(payment.status ?? "")})</p>
          </section>

          <ul className="divide-y divide-line rounded-2xl border border-line px-4">
            {(order.items ?? []).map((item: any, i: number) => (
              <li key={i} className="flex items-center gap-3 py-3">
                <Thumb src={item.image} name={item.product_title} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{item.product_title}</p>
                  <p className="text-xs text-muted">
                    {(item.selected_options ?? []).map((o: any) => `${o.label}: ${o.value}`).join(", ")}
                  </p>
                  <p className="text-xs text-muted">৳{item.unit_price} × {item.quantity}</p>
                </div>
                <p className="font-semibold tabular-nums text-ink">৳{item.line_total}</p>
              </li>
            ))}
          </ul>

          <dl className="space-y-1.5 rounded-2xl border border-line p-4">
            {money.map(([name, value]) => (
              <div key={name} className="flex justify-between text-muted">
                <dt>{name}</dt>
                <dd className="tabular-nums">৳{value ?? 0}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink">
              <dt>Total</dt>
              <dd className="tabular-nums">৳{order.total}</dd>
            </div>
          </dl>

          <section>
            <h3 className="mb-2 font-semibold text-ink">History</h3>
            <ol className="space-y-3 border-l-2 border-[#1d4ed8]/30 pl-4">
              {(order.status_history ?? []).map((h: any, i: number) => (
                <li key={i}>
                  <p className="font-medium capitalize text-ink">{label(h.status)}</p>
                  <p className="text-xs text-muted">
                    {new Date(h.changed_at).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" })}
                    {h.note ? ` · ${h.note}` : ""}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
{/* 
        {next.length > 0 && (
          <footer className="space-y-3 border-t border-line p-4">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (required to cancel)"
              aria-label="Status note"
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink"
            />
            <div className="flex justify-end gap-2">
              {next.map((s) => (
                <button
                  key={s}
                  type="button"
                  disabled={busy}
                  onClick={() => void change(s)}
                  className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold capitalize disabled:opacity-50 ${
                    s === "CANCELLED" ? "bg-red-500/10 text-red-600" : "bg-[#1d4ed8] text-white"
                  }`}
                >
                  {s === "CANCELLED" ? "Cancel order" : `Mark ${label(s)}`}
                </button>
              ))}
            </div>
          </footer>
        )} */}
      </aside>
    </div>
  );
}