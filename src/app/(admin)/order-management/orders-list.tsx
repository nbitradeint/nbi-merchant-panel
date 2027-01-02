
// "use client";
// import { Eye, Phone } from "lucide-react";
// import { useCallback, useEffect, useState } from "react";
// import { toast } from "sonner";
// import { PageHeader } from "@/components/layout/page-header";
// import { Modal } from "@/components/ui/modal";
// import { Pagination } from "@/components/ui/pagination";
// import { RefreshButton } from "@/components/ui/refresh-button";
// import { SearchInput } from "@/components/ui/search-input";
// import { useDebouncedValue } from "@/hooks/use-debounced-value";
// import { cn } from "@/lib/cn";
// import { label, NEXT_STATUS, OrderDetails } from "./order-details";

// // Change this if your Next.js proxy route has a different path
// const API_URL = "/api/v1/customer-order/merchant/sub-orders";
// const LIMIT = 10;

// type Order = {
//   id: string;
//   number: string;
//   customer: string;
//   phone: string;
//   items: number;
//   total: number;
//   status: string;
//   date: string;
//   raw: any;
// };

// type Shipping = { courier: string; tracking_no: string };

// const STATUSES = [
//   "PENDING", "CONFIRMED", "PACKED", "SHIPPED",
//   "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED",
// ];

// function toOrder(o: any): Order {
//   const address = o.order_id?.shipping_address;
//   return {
//     id: String(o._id),
//     number: o.sub_order_number ?? "-",
//     customer: address?.recipient_name ?? "-",
//     phone: address?.phone ?? "",
//     items: (o.items ?? []).reduce((sum: number, i: any) => sum + (i.quantity ?? 0), 0),
//     total: o.total ?? 0,
//     status: o.status ?? "PENDING",
//     date: o.created_at ?? "",
//     raw: o,
//   };
// }

// function statusStyle(status: string) {
//   const s = status.toLowerCase();
//   if (/deliver|complete/.test(s)) return "bg-[#16a34a]/10 text-[#16a34a]";
//   if (/cancel|reject|return/.test(s)) return "bg-red-500/10 text-red-600";
//   if (/pending/.test(s)) return "bg-amber-500/10 text-amber-600";
//   return "bg-[#1d4ed8]/10 text-[#1d4ed8]";
// }

// function accent(status: string) {
//   if (status === "DELIVERED") return "from-emerald-400 to-teal-500";
//   if (status === "PENDING") return "from-amber-400 to-orange-500";
//   if (/CANCEL|RETURN/.test(status)) return "from-rose-400 to-red-500";
//   return "from-blue-500 to-violet-500";
// }

// const formatDate = (value: string) =>
//   value
//     ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
//     : "-";

// export function OrdersList({
//   merchantId = "",
//   sellerInfo = null,
// }: {
//   merchantId?: string;
//   sellerInfo: object | null;
// }) {


//   console.log("seller",sellerInfo)

//   const [orders, setOrders] = useState<Order[]>([]);
//   const [page, setPage] = useState(1);
//   const [total, setTotal] = useState(0);
//   const [search, setSearch] = useState("");
//   const [status, setStatus] = useState("all");
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [from, setFrom] = useState("");
//   const [to, setTo] = useState("");
//   const [selectedId, setSelectedId] = useState<string | null>(null);

//   const [shippingId, setShippingId] = useState<string | null>(null);
//   const [courier, setCourier] = useState("");
//   const [trackingNo, setTrackingNo] = useState("");
//   const [shipping, setShipping] = useState(false);

//   // created_at is stored in Bangladesh time
//   const daysAgo = (n: number) =>
//     new Date(Date.now() + (6 - n * 24) * 3600_000).toISOString().slice(0, 10);
//   const setRange = (start: string, end: string) => {
//     setFrom(start);
//     setTo(end);
//     setPage(1);
//   };

//   const query = useDebouncedValue(search, 300).trim();

//   const load = useCallback(
//     async (signal?: AbortSignal) => {
//       setLoading(true);
//       setError("");
//       try {
//         const qs = new URLSearchParams({ page: String(page), limit: String(LIMIT) });
//         if (status !== "all") qs.set("status", status);
//         if (query) qs.set("search", query);
//         if (merchantId) qs.set("merchant_id", merchantId);
//         if (from) qs.set("from", from);
//         if (to) qs.set("to", to);
//         const res = await fetch(`${API_URL}?${qs.toString()}`, {
//           credentials: "same-origin",
//           signal,
//         });
//         const json = await res.json().catch(() => null);
//         if (!res.ok) throw new Error(json?.message || "Failed to load orders");
//         const list: any[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
//         setOrders(list.map(toOrder));
//         setTotal(json?.pagination?.total ?? json?.total ?? list.length);
//       } catch (err) {
//         if (signal?.aborted) return;
//         setError(err instanceof Error ? err.message : "Failed to load orders");
//       }
//       setLoading(false);
//     },
//     [page, status, query, merchantId, from, to]
//   );

//   useEffect(() => {
//     const controller = new AbortController();
//     void load(controller.signal);
//     return () => controller.abort();
//   }, [load]);

//   const updateStatus = async (id: string, next: string, note: string, shipment?: Shipping) => {
//     // ask for courier details before shipping
//     if (next === "SHIPPED" && !shipment) {
//       setSelectedId(null);
//       setCourier("");
//       setTrackingNo("");
//       setShippingId(id);
//       return false;
//     }

//     try {
//       const res = await fetch(`${API_URL}/${id}/status`, {
//         method: "PATCH",
//         credentials: "same-origin",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           status: next,
//           note,
//           cancel_reason: next === "CANCELLED" ? note : undefined,
//           ...shipment,
//         }),
//       });
//       const json = await res.json().catch(() => null);
//       if (!res.ok) throw new Error(json?.message || "Failed to update status");
//       toast.success(`Order marked ${label(next)}`);
//       await load();
//       return true;
//     } catch (err) {
//       toast.error(err instanceof Error ? err.message : "Failed to update status");
//       return false;
//     }
//   };

//   const submitShipment = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!shippingId || !courier.trim()) return;
//     setShipping(true);
//     const ok = await updateStatus(shippingId, "SHIPPED", "", {
//       courier: courier.trim(),
//       tracking_no: trackingNo.trim(),
//     });
//     setShipping(false);
//     if (ok) setShippingId(null);
//   };

//   const selected = orders.find((o) => o.id === selectedId);
//   const rows = orders;
//   const tabs = ["all", ...STATUSES];

//   const badge = (o: Order) => (
//     <span
//       className={cn(
//         "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
//         statusStyle(o.status)
//       )}
//     >
//       <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
//       {o.status.replace(/_/g, " ").toLowerCase()}
//     </span>
//   );

//   // Same buttons for the table and the mobile cards
//   const actions = (o: Order) => (
//     <div className="flex items-center gap-2">
//       {NEXT_STATUS[o.status] && (
//         <button
//           type="button"
//           onClick={() => void updateStatus(o.id, NEXT_STATUS[o.status][0], "")}
//           disabled={loading}
//           className="cursor-pointer rounded-xl bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold capitalize text-white active:scale-95 disabled:opacity-50 max-md:h-11 max-md:flex-1 max-md:text-sm"
//         >
//           Mark {label(NEXT_STATUS[o.status][0])}
//         </button>
//       )}
//       <button
//         type="button"
//         onClick={() => setSelectedId(o.id)}
//         className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-hover px-3 py-1.5 text-xs font-semibold text-ink active:scale-95 max-md:h-11 max-md:flex-1 max-md:text-sm"
//       >
//         <Eye size={14} /> View
//       </button>
//     </div>
//   );

//   return (
//     <>
//       <div className="flex items-start justify-between gap-3">
//         <div className="min-w-0 flex-1">
//           <PageHeader title="Orders" description="Track the orders placed with your shop." />
//         </div>
//         {/* Mobile: compact button */}
//         <div className="shrink-0 md:hidden">
//           <RefreshButton
//             size="sm"
//             isRefreshing={loading && orders.length > 0}
//             onRefresh={async () => {
//               await load();
//             }}
//           />
//         </div>
//         {/* Desktop: button with label */}
//         <div className="hidden shrink-0 md:block">
//           <RefreshButton
//             size="md"
//             label="Refresh"
//             isRefreshing={loading && orders.length > 0}
//             onRefresh={async () => {
//               await load();
//             }}
//           />
//         </div>
//       </div>

//       <div className="mb-3 flex flex-col gap-3 md:mb-4 md:rounded-2xl md:border md:border-line md:bg-surface md:p-3 lg:flex-row lg:items-center lg:justify-between">
//         <SearchInput
//           value={search}
//           onChange={(value) => {
//             setSearch(value);
//             setPage(1);
//           }}
//           placeholder="Search order, customer, phone..."
//           ariaLabel="Search orders"
//         />
//         <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:gap-1 md:rounded-xl md:bg-hover md:p-1">
//           {tabs.map((tab) => (
//             <button
//               key={tab}
//               type="button"
//               aria-pressed={status === tab}
//               onClick={() => {
//                 setStatus(tab);
//                 setPage(1);
//               }}
//               className={cn(
//                 "shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors md:rounded-lg md:px-3 md:py-1.5",
//                 status === tab ? "bg-[#1d4ed8] text-white" : "text-muted hover:text-ink max-md:border max-md:border-line max-md:bg-surface"
//               )}
//             >
//               {tab.replace(/_/g, " ").toLowerCase()}
//             </button>
//           ))}
//         </div>
//       </div>

//       <div className="mb-4 grid grid-cols-3 items-end gap-2 rounded-2xl border border-line bg-surface p-3 text-sm md:flex md:flex-wrap md:gap-3">
//         <div className="col-span-3 grid grid-cols-2 gap-2 md:flex md:gap-3">
//           {(
//             [
//               ["From", from, (v: string) => setRange(v, to)],
//               ["To", to, (v: string) => setRange(from, v)],
//             ] as const
//           ).map(([name, value, onChange]) => (
//             <label key={name} className="min-w-0 space-y-1 text-muted">
//               <span className="block">{name}</span>
//               <input
//                 type="date"
//                 value={value}
//                 min={name === "To" ? from : undefined}
//                 max={name === "From" ? to : undefined}
//                 onChange={(e) => onChange(e.target.value)}
//                 className="w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2 text-ink"
//               />
//             </label>
//           ))}
//         </div>
//         {(
//           [
//             ["Today", daysAgo(0), daysAgo(0)],
//             ["Last 7 days", daysAgo(6), daysAgo(0)],
//             ["All time", "", ""],
//           ] as const
//         ).map(([name, start, end]) => (
//           <button
//             key={name}
//             type="button"
//             aria-pressed={from === start && to === end}
//             onClick={() => setRange(start, end)}
//             className={cn(
//               "cursor-pointer rounded-xl px-3 py-2 font-medium",
//               from === start && to === end ? "bg-[#1d4ed8] text-white" : "bg-hover text-muted"
//             )}
//           >
//             {name}
//           </button>
//         ))}
//       </div>

//       <div className="md:overflow-hidden md:rounded-2xl md:border md:border-line md:bg-surface md:shadow-sm">
//         {loading && orders.length === 0 ? (
//           <div className="space-y-3 md:p-6">
//             {[0, 1, 2, 3].map((n) => (
//               <div key={n} className="h-32 animate-pulse rounded-2xl bg-hover md:h-12 md:rounded-lg" />
//             ))}
//           </div>
//         ) : error ? (
//           <p className="px-6 py-14 text-center text-sm text-red-600">{error}</p>
//         ) : rows.length === 0 ? (
//           <p className="px-6 py-14 text-center text-sm text-muted">No orders found.</p>
//         ) : (
//           <>
//             {/* Mobile: live summary of the current filter */}
//             <div className="relative mb-3 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-5 text-white shadow-lg md:hidden">
//               <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-cyan-400/25 blur-2xl" />
//               <p className="text-xs capitalize text-white/70">
//                 {status === "all" ? "All orders" : `${status.replace(/_/g, " ").toLowerCase()} orders`}
//               </p>
//               <p className="mt-1 text-4xl font-bold tabular-nums">{total}</p>
//               <div className="mt-4 grid grid-cols-2 gap-2">
//                 {[
//                   ["Value on this page", `৳${rows.reduce((sum, o) => sum + o.total, 0).toLocaleString("en-IN")}`],
//                   ["Need action here", rows.filter((o) => NEXT_STATUS[o.status]).length],
//                 ].map(([name, value]) => (
//                   <div key={name} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
//                     <p className="text-[11px] text-white/70">{name}</p>
//                     <p className="text-lg font-semibold tabular-nums">{value}</p>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             {/* Mobile: app-style cards */}
//             <ul className="space-y-3 md:hidden">
//               {rows.map((o) => (
//                 <li key={o.id} className="relative space-y-3 overflow-hidden rounded-3xl border border-line bg-surface p-4 pt-5 shadow-sm transition-transform active:scale-[0.99]">
//                   <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r", accent(o.status))} />
//                   <div className="flex items-center justify-between gap-2">
//                     <p className="min-w-0 truncate font-mono text-sm font-semibold text-ink">{o.number}</p>
//                     {badge(o)}
//                   </div>
//                   <div className="flex items-center gap-3">
//                     <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-bold uppercase text-white", accent(o.status))}>
//                       {o.customer.charAt(0)}
//                     </span>
//                     <div className="min-w-0 flex-1">
//                       <p className="truncate font-medium text-ink">{o.customer}</p>
//                       <p className="text-xs text-muted">{o.phone}</p>
//                     </div>
//                     {o.phone && (
//                       <a
//                         href={`tel:${o.phone}`}
//                         aria-label={`Call ${o.customer}`}
//                         className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#16a34a]/10 text-[#16a34a] active:scale-90"
//                       >
//                         <Phone size={18} />
//                       </a>
//                     )}
//                   </div>
//                   <div className="flex items-end justify-between border-t border-line pt-3">
//                     <p className="text-xs text-muted">
//                       {o.items} {o.items === 1 ? "item" : "items"} · {formatDate(o.date)}
//                     </p>
//                     <p className="text-lg font-bold tabular-nums text-ink">৳{o.total}</p>
//                   </div>
//                   {actions(o)}
//                 </li>
//               ))}
//             </ul>

//             {/* Desktop: table */}
//             <div className="hidden overflow-x-auto md:block">
//               <table className="w-full text-sm">
//                 <thead className="border-b border-line bg-hover text-muted">
//                   <tr>
//                     {["Order", "Customer", "Items", "Total", "Status", "Date", "Action"].map((h) => (
//                       <th key={h} className="px-4 py-3 text-left font-medium">
//                         {h}
//                       </th>
//                     ))}
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-line">
//                   {rows.map((o) => (
//                     <tr key={o.id} className="group transition-colors duration-200 hover:bg-[#1d4ed8]/5">
//                       <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-ink transition-shadow duration-300 group-hover:shadow-[inset_4px_0_0_#1d4ed8]">
//                         {o.number}
//                       </td>
//                       <td className="px-4 py-3">
//                         <p className="whitespace-nowrap font-medium text-ink">{o.customer}</p>
//                         <p className="text-xs text-muted">{o.phone}</p>
//                       </td>
//                       <td className="px-4 py-3 tabular-nums text-ink">{o.items}</td>
//                       <td className="whitespace-nowrap px-4 py-3 text-base font-semibold tabular-nums text-ink">
//                         ৳{o.total}
//                       </td>
//                       <td className="px-4 py-3">{badge(o)}</td>
//                       <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(o.date)}</td>
//                       <td className="whitespace-nowrap px-4 py-3">{actions(o)}</td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </>
//         )}
//         <Pagination
//           page={page}
//           totalPages={Math.max(1, Math.ceil(total / LIMIT))}
//           total={total}
//           limit={LIMIT}
//           disabled={loading}
//           onChange={setPage}
//         />
//       </div>

//       {selected && (
//         <OrderDetails
//           key={selected.id}
//           order={selected.raw}
//           onClose={() => setSelectedId(null)}
//           onUpdate={updateStatus}
//           sellerInfo= {sellerInfo}
//         />
//       )}

//       <Modal open={Boolean(shippingId)} onClose={() => !shipping && setShippingId(null)} title="Ship order">
//         <form className="space-y-4" onSubmit={submitShipment}>
//           <label className="block space-y-1 text-sm text-muted">
//             <span>Courier name *</span>
//             <input
//               required
//               value={courier}
//               onChange={(e) => setCourier(e.target.value)}
//               className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink md:text-sm"
//             />
//           </label>
//           <label className="block space-y-1 text-sm text-muted">
//             <span>Tracking number (optional)</span>
//             <input
//               value={trackingNo}
//               onChange={(e) => setTrackingNo(e.target.value)}
//               className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink md:text-sm"
//             />
//           </label>
//           <button
//             type="submit"
//             disabled={shipping || !courier.trim()}
//             className="w-full cursor-pointer rounded-xl bg-[#1d4ed8] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 max-md:h-12"
//           >
//             {shipping ? "Saving..." : "Mark shipped"}
//           </button>
//         </form>
//       </Modal>
//     </>
//   );
// }




"use client";
import { Eye, Phone } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/page-header";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { RefreshButton } from "@/components/ui/refresh-button";
import { SearchInput } from "@/components/ui/search-input";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/cn";
import { label, NEXT_STATUS, OrderDetails } from "./order-details";

// Change this if your Next.js proxy route has a different path
const API_URL = "/api/v1/customer-order/merchant/sub-orders";
const LIMIT = 10;
// Used only while a date filter is on
const BATCH = 100;
const MAX_BATCHES = 50;

type Order = {
  id: string;
  number: string;
  customer: string;
  phone: string;
  items: number;
  total: number;
  status: string;
  date: string;
  raw: any;
};

type Shipping = { courier: string; tracking_no: string };

const STATUSES = [
  "PENDING", "CONFIRMED", "PACKED", "SHIPPED",
  "DELIVERED", "CANCELLED", "RETURN_REQUESTED", "RETURNED",
];

function toOrder(o: any): Order {
  const address = o.order_id?.shipping_address;
  return {
    id: String(o._id),
    number: o.sub_order_number ?? "-",
    customer: address?.recipient_name ?? "-",
    phone: address?.phone ?? "",
    items: (o.items ?? []).reduce((sum: number, i: any) => sum + (i.quantity ?? 0), 0),
    total: o.total ?? 0,
    status: o.status ?? "PENDING",
    date: o.created_at ?? "",
    raw: o,
  };
}

function statusStyle(status: string) {
  const s = status.toLowerCase();
  if (/deliver|complete/.test(s)) return "bg-[#16a34a]/10 text-[#16a34a]";
  if (/cancel|reject|return/.test(s)) return "bg-red-500/10 text-red-600";
  if (/pending/.test(s)) return "bg-amber-500/10 text-amber-600";
  return "bg-[#1d4ed8]/10 text-[#1d4ed8]";
}

function accent(status: string) {
  if (status === "DELIVERED") return "from-emerald-400 to-teal-500";
  if (status === "PENDING") return "from-amber-400 to-orange-500";
  if (/CANCEL|RETURN/.test(status)) return "from-rose-400 to-red-500";
  return "from-blue-500 to-violet-500";
}

const formatDate = (value: string) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
    : "-";

// created_at is stored in Bangladesh time
const daysAgo = (n: number) =>
  new Date(Date.now() + (6 - n * 24) * 3600_000).toISOString().slice(0, 10);

export function OrdersList({
  merchantId = "",
  sellerInfo = null,
}: {
  merchantId?: string;
  sellerInfo: object | null;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [shippingId, setShippingId] = useState<string | null>(null);
  const [courier, setCourier] = useState("");
  const [trackingNo, setTrackingNo] = useState("");
  const [shipping, setShipping] = useState(false);

  const setRange = (start: string, end: string) => {
    setFrom(start);
    setTo(end);
    setPage(1);
  };

  const query = useDebouncedValue(search, 300).trim();

  const load = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError("");

      const fetchOrders = async (pageNo: number, limit: number) => {
        const qs = new URLSearchParams({ page: String(pageNo), limit: String(limit) });
        if (status !== "all") qs.set("status", status);
        if (query) qs.set("search", query);
        if (merchantId) qs.set("merchant_id", merchantId);
        const res = await fetch(`${API_URL}?${qs.toString()}`, {
          credentials: "same-origin",
          cache: "no-store",
          signal,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok) throw new Error(json?.message || "Failed to load orders");
        const list: any[] = Array.isArray(json?.data) ? json.data : Array.isArray(json) ? json : [];
        const count: number | undefined = json?.pagination?.total ?? json?.total;
        return { list, count };
      };

      try {
        if (!from && !to) {
          const { list, count } = await fetchOrders(page, LIMIT);
          if (signal?.aborted) return;
          setOrders(list.map(toOrder));
          setTotal(count ?? list.length);
        } else {
          // The API does not filter by date, so load the orders and filter them here
          const all: any[] = [];
          for (let pageNo = 1; pageNo <= MAX_BATCHES; pageNo++) {
            const { list, count } = await fetchOrders(pageNo, BATCH);
            if (signal?.aborted) return;
            all.push(...list);
            if (!list.length || (count !== undefined ? all.length >= count : list.length < BATCH)) break;
          }
          const matched = all.filter((o) => {
            const day = String(o.created_at ?? "").slice(0, 10);
            return (!from || day >= from) && (!to || day <= to);
          });
          setOrders(matched.slice((page - 1) * LIMIT, page * LIMIT).map(toOrder));
          setTotal(matched.length);
        }
      } catch (err) {
        if (signal?.aborted) return;
        setError(err instanceof Error ? err.message : "Failed to load orders");
      }
      setLoading(false);
    },
    [page, status, query, merchantId, from, to]
  );

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const updateStatus = async (id: string, next: string, note: string, shipment?: Shipping) => {
    // ask for courier details before shipping
    if (next === "SHIPPED" && !shipment) {
      setSelectedId(null);
      setCourier("");
      setTrackingNo("");
      setShippingId(id);
      return false;
    }

    try {
      const res = await fetch(`${API_URL}/${id}/status`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: next,
          note,
          cancel_reason: next === "CANCELLED" ? note : undefined,
          ...shipment,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) throw new Error(json?.message || "Failed to update status");
      toast.success(`Order marked ${label(next)}`);
      await load();
      return true;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update status");
      return false;
    }
  };

  const submitShipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shippingId || !courier.trim()) return;
    setShipping(true);
    const ok = await updateStatus(shippingId, "SHIPPED", "", {
      courier: courier.trim(),
      tracking_no: trackingNo.trim(),
    });
    setShipping(false);
    if (ok) setShippingId(null);
  };

  const selected = orders.find((o) => o.id === selectedId);
  const rows = orders;
  const tabs = ["all", ...STATUSES];

  const badge = (o: Order) => (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize",
        statusStyle(o.status)
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {o.status.replace(/_/g, " ").toLowerCase()}
    </span>
  );

  // Same buttons for the table and the mobile cards
  const actions = (o: Order) => (
    <div className="flex items-center gap-2">
      {NEXT_STATUS[o.status] && (
        <button
          type="button"
          onClick={() => void updateStatus(o.id, NEXT_STATUS[o.status][0], "")}
          disabled={loading}
          className="cursor-pointer rounded-xl bg-[#1d4ed8] px-3 py-1.5 text-xs font-semibold capitalize text-white active:scale-95 disabled:opacity-50 max-md:h-11 max-md:flex-1 max-md:text-sm"
        >
          Mark {label(NEXT_STATUS[o.status][0])}
        </button>
      )}
      <button
        type="button"
        onClick={() => setSelectedId(o.id)}
        className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-hover px-3 py-1.5 text-xs font-semibold text-ink active:scale-95 max-md:h-11 max-md:flex-1 max-md:text-sm"
      >
        <Eye size={14} /> View
      </button>
    </div>
  );

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <PageHeader title="Orders" description="Track the orders placed with your shop." />
        </div>
        {/* Mobile: compact button */}
        <div className="shrink-0 md:hidden">
          <RefreshButton
            size="sm"
            isRefreshing={loading && orders.length > 0}
            onRefresh={async () => {
              await load();
            }}
          />
        </div>
        {/* Desktop: button with label */}
        <div className="hidden shrink-0 md:block">
          <RefreshButton
            size="md"
            label="Refresh"
            isRefreshing={loading && orders.length > 0}
            onRefresh={async () => {
              await load();
            }}
          />
        </div>
      </div>

      <div className="mb-3 flex flex-col gap-3 md:mb-4 md:rounded-2xl md:border md:border-line md:bg-surface md:p-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={search}
          onChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder="Search order, customer, phone..."
          ariaLabel="Search orders"
        />
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:gap-1 md:rounded-xl md:bg-hover md:p-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              aria-pressed={status === tab}
              onClick={() => {
                setStatus(tab);
                setPage(1);
              }}
              className={cn(
                "shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium capitalize transition-colors md:rounded-lg md:px-3 md:py-1.5",
                status === tab ? "bg-[#1d4ed8] text-white" : "text-muted hover:text-ink max-md:border max-md:border-line max-md:bg-surface"
              )}
            >
              {tab.replace(/_/g, " ").toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-4 grid grid-cols-3 items-end gap-2 rounded-2xl border border-line bg-surface p-3 text-sm md:flex md:flex-wrap md:gap-3">
        <div className="col-span-3 grid grid-cols-2 gap-2 md:flex md:gap-3">
          {(
            [
              ["From", from, (v: string) => setRange(v, to)],
              ["To", to, (v: string) => setRange(from, v)],
            ] as const
          ).map(([name, value, onChange]) => (
            <label key={name} className="min-w-0 space-y-1 text-muted">
              <span className="block">{name}</span>
              <input
                type="date"
                value={value}
                min={name === "To" ? from : undefined}
                max={name === "From" ? to : undefined}
                onChange={(e) => onChange(e.target.value)}
                className="w-full min-w-0 rounded-xl border border-line bg-surface px-3 py-2 text-ink"
              />
            </label>
          ))}
        </div>
        {(
          [
            ["Today", daysAgo(0), daysAgo(0)],
            ["Last 7 days", daysAgo(6), daysAgo(0)],
            ["All time", "", ""],
          ] as const
        ).map(([name, start, end]) => (
          <button
            key={name}
            type="button"
            aria-pressed={from === start && to === end}
            onClick={() => setRange(start, end)}
            className={cn(
              "cursor-pointer rounded-xl px-3 py-2 font-medium",
              from === start && to === end ? "bg-[#1d4ed8] text-white" : "bg-hover text-muted"
            )}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="md:overflow-hidden md:rounded-2xl md:border md:border-line md:bg-surface md:shadow-sm">
        {loading && orders.length === 0 ? (
          <div className="space-y-3 md:p-6">
            {[0, 1, 2, 3].map((n) => (
              <div key={n} className="h-32 animate-pulse rounded-2xl bg-hover md:h-12 md:rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <p className="px-6 py-14 text-center text-sm text-red-600">{error}</p>
        ) : rows.length === 0 ? (
          <p className="px-6 py-14 text-center text-sm text-muted">No orders found.</p>
        ) : (
          <>
            {/* Mobile: live summary of the current filter */}
            <div className="relative mb-3 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-blue-700 p-5 text-white shadow-lg md:hidden">
              <div aria-hidden className="absolute -right-10 -top-10 size-40 rounded-full bg-cyan-400/25 blur-2xl" />
              <p className="text-xs capitalize text-white/70">
                {status === "all" ? "All orders" : `${status.replace(/_/g, " ").toLowerCase()} orders`}
              </p>
              <p className="mt-1 text-4xl font-bold tabular-nums">{total}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {[
                  ["Value on this page", `৳${rows.reduce((sum, o) => sum + o.total, 0).toLocaleString("en-IN")}`],
                  ["Need action here", rows.filter((o) => NEXT_STATUS[o.status]).length],
                ].map(([name, value]) => (
                  <div key={name} className="rounded-2xl bg-white/10 p-3 backdrop-blur">
                    <p className="text-[11px] text-white/70">{name}</p>
                    <p className="text-lg font-semibold tabular-nums">{value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Mobile: app-style cards */}
            <ul className="space-y-3 md:hidden">
              {rows.map((o) => (
                <li key={o.id} className="relative space-y-3 overflow-hidden rounded-3xl border border-line bg-surface p-4 pt-5 shadow-sm transition-transform active:scale-[0.99]">
                  <span aria-hidden className={cn("absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r", accent(o.status))} />
                  <div className="flex items-center justify-between gap-2">
                    <p className="min-w-0 truncate font-mono text-sm font-semibold text-ink">{o.number}</p>
                    {badge(o)}
                  </div>
                  <div className="flex items-center gap-3">
                    <span aria-hidden className={cn("flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-lg font-bold uppercase text-white", accent(o.status))}>
                      {o.customer.charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-ink">{o.customer}</p>
                      <p className="text-xs text-muted">{o.phone}</p>
                    </div>
                    {o.phone && (
                      <a
                        href={`tel:${o.phone}`}
                        aria-label={`Call ${o.customer}`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#16a34a]/10 text-[#16a34a] active:scale-90"
                      >
                        <Phone size={18} />
                      </a>
                    )}
                  </div>
                  <div className="flex items-end justify-between border-t border-line pt-3">
                    <p className="text-xs text-muted">
                      {o.items} {o.items === 1 ? "item" : "items"} · {formatDate(o.date)}
                    </p>
                    <p className="text-lg font-bold tabular-nums text-ink">৳{o.total}</p>
                  </div>
                  {actions(o)}
                </li>
              ))}
            </ul>

            {/* Desktop: table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="border-b border-line bg-hover text-muted">
                  <tr>
                    {["Order", "Customer", "Items", "Total", "Status", "Date", "Action"].map((h) => (
                      <th key={h} className="px-4 py-3 text-left font-medium">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {rows.map((o) => (
                    <tr key={o.id} className="group transition-colors duration-200 hover:bg-[#1d4ed8]/5">
                      <td className="whitespace-nowrap px-4 py-3 font-mono font-medium text-ink transition-shadow duration-300 group-hover:shadow-[inset_4px_0_0_#1d4ed8]">
                        {o.number}
                      </td>
                      <td className="px-4 py-3">
                        <p className="whitespace-nowrap font-medium text-ink">{o.customer}</p>
                        <p className="text-xs text-muted">{o.phone}</p>
                      </td>
                      <td className="px-4 py-3 tabular-nums text-ink">{o.items}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-base font-semibold tabular-nums text-ink">
                        ৳{o.total}
                      </td>
                      <td className="px-4 py-3">{badge(o)}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted">{formatDate(o.date)}</td>
                      <td className="whitespace-nowrap px-4 py-3">{actions(o)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
        <Pagination
          page={page}
          totalPages={Math.max(1, Math.ceil(total / LIMIT))}
          total={total}
          limit={LIMIT}
          disabled={loading}
          onChange={setPage}
        />
      </div>

      {selected && (
        <OrderDetails
          key={selected.id}
          order={selected.raw}
          onClose={() => setSelectedId(null)}
          onUpdate={updateStatus}
          sellerInfo={sellerInfo}
        />
      )}

      <Modal open={Boolean(shippingId)} onClose={() => !shipping && setShippingId(null)} title="Ship order">
        <form className="space-y-4" onSubmit={submitShipment}>
          <label className="block space-y-1 text-sm text-muted">
            <span>Courier name *</span>
            <input
              required
              value={courier}
              onChange={(e) => setCourier(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink md:text-sm"
            />
          </label>
          <label className="block space-y-1 text-sm text-muted">
            <span>Tracking number (optional)</span>
            <input
              value={trackingNo}
              onChange={(e) => setTrackingNo(e.target.value)}
              className="w-full rounded-xl border border-line bg-surface px-3 py-2 text-base text-ink md:text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={shipping || !courier.trim()}
            className="w-full cursor-pointer rounded-xl bg-[#1d4ed8] px-3 py-2 text-sm font-semibold text-white disabled:opacity-50 max-md:h-12"
          >
            {shipping ? "Saving..." : "Mark shipped"}
          </button>
        </form>
      </Modal>
    </>
  );
}