// import { cookies } from "next/headers";
// import { ShoppingBag, ShoppingCart, ArrowUpRight, Package, LayoutGrid } from "lucide-react";
// import { SESSION_COOKIE } from "@/features/auth/constants";
// import { getCurrentUser } from "@/features/auth/session";

// const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

// interface Summary {
//   totalOrders: number;
//   pendingOrders: number;
//   totalProducts: number;
//   totalCategories: number;
// }

// async function getSummary(merchantId: string): Promise<Summary | null> {
//   if (!merchantId) return null;

//   try {
//     const token = (await cookies()).get(SESSION_COOKIE)?.value;
//     if (!token) return null;

//     const res = await fetch(`${API_URL}/dashboard/marchant-summary`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify({ merchantId }),
//       cache: "no-store",
//     });
//     if (!res.ok) {
//       console.error("Summary API failed:", res.status);
//       return null;
//     }
//     const json = await res.json();
//     return json.success ? json.data : null;
//   } catch (error) {
//     console.error("Summary API error:", error);
//     return null;
//   }
// }

// const cards = [
//   { key: "totalProducts", title: "Total products", icon: Package, gradient: "from-blue-500 to-indigo-600" },
//   { key: "totalOrders", title: "Total orders", icon: ShoppingCart, gradient: "from-violet-500 to-fuchsia-600" },
//   { key: "pendingOrders", title: "Pending orders", icon: ShoppingBag, gradient: "from-amber-500 to-orange-600" },
//   { key: "totalCategories", title: "Total categories", icon: LayoutGrid, gradient: "from-emerald-500 to-teal-600" },
// ] as const;

// const recentOrders = [
//   { id: "#ORD-1001", customer: "Rahim Ahmed", date: "22 Dec 2026", amount: "৳ 2,500", status: "Delivered" },
//   { id: "#ORD-1002", customer: "Karim Hasan", date: "22 Dec 2026", amount: "৳ 1,800", status: "Pending" },
//   { id: "#ORD-1003", customer: "Sakib Hossain", date: "21 Dec 2026", amount: "৳ 3,200", status: "Processing" },
// ];

// const actions = [
//   { label: "Add New Product", href: "/add-products" },
//   { label: "Manage Products", href: "/all-products" },
//   { label: "View Orders", href: "/order-management" },
//   { label: "Manage Category & Subcategory", href: "/add-cat-subcat" },
// ];

// const statusColor: Record<string, string> = {
//   Delivered: "bg-green-100 text-green-700",
//   Pending: "bg-orange-100 text-orange-700",
//   Processing: "bg-blue-100 text-blue-700",
// };

// export default async function DashboardPage({
//   searchParams,
// }: {
//   searchParams: Promise<{ merchantId?: string }>;
// }) {
//   const user = await getCurrentUser();
//   const merchantId =
//     user?.role === "merchant"
//       ? ((user as { merchant_id?: string }).merchant_id ?? "")
//       : ((await searchParams).merchantId ?? "");

//   const summary = await getSummary(merchantId);

//   return (
//     <div className="space-y-6 p-4 md:p-6">
//       <div>
//         <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
//         <p className="mt-1 text-sm text-muted-foreground">Welcome back! Here is your store overview.</p>
//       </div>

//       {!summary && (
//         <p role="alert" className="rounded-lg border border-border bg-card p-3 text-sm text-red-600">
//           Could not load your store totals. Refresh the page or log in again.
//         </p>
//       )}

//       <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         {cards.map(({ key, title, icon: Icon, gradient }) => (
//           <div
//             key={key}
//             className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white shadow-lg`}
//           >
//             <Icon aria-hidden size={110} strokeWidth={1.25} className="absolute -bottom-5 -right-4 opacity-15" />
//             <div className="w-fit rounded-xl bg-white/20 p-3">
//               <Icon size={22} />
//             </div>
//             <p className="mt-5 text-sm font-medium text-white/85">{title}</p>
//             <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight">
//               {summary ? summary[key].toLocaleString("en-IN") : "—"}
//             </p>
//           </div>
//         ))}
//       </div>

//       <div className="grid gap-6 lg:grid-cols-3">
//         <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
//           <div className="flex items-center justify-between">
//             <div>
//               <h2 className="font-semibold text-foreground">Sales Overview</h2>
//               <p className="mt-1 text-sm text-muted-foreground">Sample data</p>
//             </div>
//           </div>
//           <div className="mt-8 flex h-48 items-end justify-between gap-3">
//             {[40, 65, 45, 80, 55, 90, 70, 100, 60, 85, 75, 95].map((height, index) => (
//               <div key={index} style={{ height: `${height}%` }} className="flex-1 rounded-t-md bg-primary/80 hover:bg-primary" />
//             ))}
//           </div>
//           <div className="mt-3 flex justify-between text-xs text-muted-foreground">
//             {["Jan", "Mar", "May", "Jul", "Sep", "Dec"].map((m) => <span key={m}>{m}</span>)}
//           </div>
//         </div>

//         <div className="rounded-xl border border-border bg-card p-5">
//           <h2 className="font-semibold text-foreground">Quick Actions</h2>
//           <div className="mt-4 space-y-3">
//             {actions.map((action) => (
//               <a
//                 key={action.label}
//                 href={action.href}
//                 className="flex items-center justify-between rounded-lg border border-border p-3 text-sm font-medium text-foreground transition hover:bg-hover"
//               >
//                 {action.label}
//                 <ArrowUpRight size={17} />
//               </a>
//             ))}
//           </div>
//         </div>
//       </div>

//       {/* <div className="overflow-hidden rounded-xl border border-border bg-card">
//         <div className="flex items-center justify-between border-b border-border p-5">
//           <div>
//             <h2 className="font-semibold text-foreground">Recent Orders</h2>
//             <p className="mt-1 text-xs text-muted-foreground">Sample data</p>
//           </div>
//           <a href="/orders" className="text-sm font-medium text-primary hover:underline">View All</a>
//         </div>
//         <div className="overflow-x-auto">
//           <table className="w-full whitespace-nowrap text-left text-sm">
//             <thead className="bg-hover text-muted-foreground">
//               <tr>
//                 {["Order ID", "Customer", "Date", "Amount", "Status"].map((h) => (
//                   <th key={h} className="px-5 py-3 font-medium">{h}</th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-border">
//               {recentOrders.map((order) => (
//                 <tr key={order.id}>
//                   <td className="px-5 py-4 font-medium text-foreground">{order.id}</td>
//                   <td className="px-5 py-4 text-foreground">{order.customer}</td>
//                   <td className="px-5 py-4 text-muted-foreground">{order.date}</td>
//                   <td className="px-5 py-4 font-medium text-foreground">{order.amount}</td>
//                   <td className="px-5 py-4">
//                     <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusColor[order.status]}`}>
//                       {order.status}
//                     </span>
//                   </td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div> */}
//     </div>
//   );
// }



import { cookies } from "next/headers";
import { ShoppingBag, ShoppingCart, ArrowUpRight, Package, LayoutGrid, PlusCircle, Home } from "lucide-react";
import { HOME_AFTER_LOGIN } from "@/config/routes";
import { SESSION_COOKIE } from "@/features/auth/constants";
import { getCurrentUser } from "@/features/auth/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

interface Summary {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  totalCategories: number;
}

async function getSummary(merchantId: string): Promise<Summary | null> {
  if (!merchantId) return null;

  try {
    const token = (await cookies()).get(SESSION_COOKIE)?.value;
    if (!token) return null;

    const res = await fetch(`${API_URL}/dashboard/marchant-summary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ merchantId }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Summary API failed:", res.status);
      return null;
    }
    const json = await res.json();
    return json.success ? json.data : null;
  } catch (error) {
    console.error("Summary API error:", error);
    return null;
  }
}

const cards = [
  { key: "totalProducts", title: "Total products", icon: Package, gradient: "from-blue-500 to-indigo-600" },
  { key: "totalOrders", title: "Total orders", icon: ShoppingCart, gradient: "from-violet-500 to-fuchsia-600" },
  { key: "pendingOrders", title: "Pending orders", icon: ShoppingBag, gradient: "from-amber-500 to-orange-600" },
  { key: "totalCategories", title: "Total categories", icon: LayoutGrid, gradient: "from-emerald-500 to-teal-600" },
] as const;

const recentOrders = [
  { id: "#ORD-1001", customer: "Rahim Ahmed", date: "22 Dec 2026", amount: "৳ 2,500", status: "Delivered" },
  { id: "#ORD-1002", customer: "Karim Hasan", date: "22 Dec 2026", amount: "৳ 1,800", status: "Pending" },
  { id: "#ORD-1003", customer: "Sakib Hossain", date: "21 Dec 2026", amount: "৳ 3,200", status: "Processing" },
];

const actions = [
  { label: "Add New Product", short: "Add", href: "/add-products", icon: PlusCircle },
  { label: "Manage Products", short: "Products", href: "/all-products", icon: Package },
  { label: "View Orders", short: "Orders", href: "/order-management", icon: ShoppingCart },
  { label: "Manage Category & Subcategory", short: "Category", href: "/add-cat-subcat", icon: LayoutGrid },
];

const statusColor: Record<string, string> = {
  Delivered: "bg-green-100 text-green-700",
  Pending: "bg-orange-100 text-orange-700",
  Processing: "bg-blue-100 text-blue-700",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ merchantId?: string }>;
}) {
  const user = await getCurrentUser();
  const merchantId =
    user?.role === "merchant"
      ? ((user as { merchant_id?: string }).merchant_id ?? "")
      : ((await searchParams).merchantId ?? "");

  const summary = await getSummary(merchantId);

  return (
    <div className="space-y-5 p-4 pb-24 md:space-y-6 md:p-6">
      <div className="-mx-4 -mt-4 rounded-b-3xl bg-gradient-to-br from-emerald-600 to-emerald-900 px-5 py-6 text-white md:m-0 md:rounded-none md:bg-none md:p-0">
        <h1 className="text-2xl font-bold md:text-foreground">Dashboard</h1>
        <p className="mt-1 text-sm text-white/80 md:text-muted-foreground">Welcome back! Here is your store overview.</p>
      </div>

      {!summary && (
        <p role="alert" className="rounded-lg border border-border bg-card p-3 text-sm text-red-600">
          Could not load your store totals. Refresh the page or log in again.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        {cards.map(({ key, title, icon: Icon, gradient }) => (
          <div
            key={key}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${gradient} p-4 text-white shadow-lg active:scale-[0.98] md:p-5`}
          >
            <Icon aria-hidden size={110} strokeWidth={1.25} className="absolute -bottom-5 -right-4 opacity-15" />
            <div className="w-fit rounded-xl bg-white/20 p-3">
              <Icon size={22} />
            </div>
            <p className="mt-3 text-xs font-medium md:mt-5 md:text-sm text-white/85">{title}</p>
            <p className="mt-1 text-3xl md:text-4xl font-bold tabular-nums tracking-tight">
              {summary ? summary[key].toLocaleString("en-IN") : "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 md:gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground">Sales Overview</h2>
              <p className="mt-1 text-sm text-muted-foreground">Sample data</p>
            </div>
          </div>
          <div className="mt-6 flex h-36 items-end justify-between gap-1.5 md:mt-8 md:h-48 md:gap-3">
            {[40, 65, 45, 80, 55, 90, 70, 100, 60, 85, 75, 95].map((height, index) => (
              <div key={index} style={{ height: `${height}%` }} className="flex-1 rounded-t-md bg-primary/80 hover:bg-primary" />
            ))}
          </div>
          <div className="mt-3 flex justify-between text-xs text-muted-foreground">
            {["Jan", "Mar", "May", "Jul", "Sep", "Dec"].map((m) => <span key={m}>{m}</span>)}
          </div>
        </div>

        <div className="order-first rounded-2xl border border-border bg-card p-4 md:rounded-xl md:p-5 lg:order-none">
          <h2 className="font-semibold text-foreground">Quick Actions</h2>
          <div className="mt-4 grid grid-cols-4 gap-2 md:block md:space-y-3">
            {actions.map((action) => (
              <a
                key={action.label}
                href={action.href}
                className="flex flex-col items-center gap-2 text-xs font-medium text-foreground transition active:scale-95 md:flex-row md:justify-between md:rounded-lg md:border md:border-border md:p-3 md:text-sm md:hover:bg-hover"
              >
                <span className="flex size-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 md:hidden">
                  <action.icon size={23} />
                </span>
                <span className="md:hidden">{action.short}</span>
                <span className="hidden md:inline">{action.label}</span>
                <ArrowUpRight size={17} className="hidden md:block" />
              </a>
            ))}
          </div>
        </div>
      </div>

   
    </div>
  );
}

