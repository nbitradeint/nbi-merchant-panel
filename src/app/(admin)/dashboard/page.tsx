
"use client";

import {
  ShoppingBag,
  ShoppingCart,
  Wallet,
  TrendingUp,
  ArrowUpRight,
  Package,
} from "lucide-react";

const stats = [
  {
    title: "Total Products",
    value: "125",
    change: "+12%",
    icon: Package,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Total Orders",
    value: "48",
    change: "+8%",
    icon: ShoppingCart,
    color: "bg-purple-100 text-purple-600",
  },
  {
    title: "Total Revenue",
    value: "৳ 85,500",
    change: "+15%",
    icon: Wallet,
    color: "bg-green-100 text-green-600",
  },
  {
    title: "Pending Orders",
    value: "12",
    change: "Needs attention",
    icon: ShoppingBag,
    color: "bg-orange-100 text-orange-600",
  },
];

const recentOrders = [
  {
    id: "#ORD-1001",
    customer: "Rahim Ahmed",
    date: "22 Dec 2026",
    amount: "৳ 2,500",
    status: "Delivered",
  },
  {
    id: "#ORD-1002",
    customer: "Karim Hasan",
    date: "22 Dec 2026",
    amount: "৳ 1,800",
    status: "Pending",
  },
  {
    id: "#ORD-1003",
    customer: "Sakib Hossain",
    date: "21 Dec 2026",
    amount: "৳ 3,200",
    status: "Processing",
  },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Welcome back! Here is your store overview.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-lg p-3 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <TrendingUp className="text-green-500" size={18} />
              </div>

              <p className="mt-4 text-sm text-muted-foreground">
                {item.title}
              </p>

              <div className="mt-1 flex items-center justify-between gap-2">
                <h2 className="text-2xl font-bold text-foreground">
                  {item.value}
                </h2>
                <span className="text-xs font-medium text-green-600">
                  {item.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Overview */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-foreground">
                Sales Overview
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your store performance
              </p>
            </div>
            <span className="text-sm text-green-600">
              +15% this month
            </span>
          </div>

          <div className="mt-8 flex h-48 items-end justify-between gap-3">
            {[40, 65, 45, 80, 55, 90, 70, 100, 60, 85, 75, 95].map(
              (height, index) => (
                <div
                  key={index}
                  className="flex h-full flex-1 flex-col justify-end"
                >
                  <div
                    style={{ height: `${height}%` }}
                    className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                  />
                </div>
              )
            )}
          </div>

          <div className="mt-3 flex justify-between text-xs text-muted-foreground">
            <span>Jan</span>
            <span>Mar</span>
            <span>May</span>
            <span>Jul</span>
            <span>Sep</span>
            <span>Dec</span>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="font-semibold text-foreground">
            Quick Actions
          </h2>

          <div className="mt-4 space-y-3">
            {[
              { label: "Add New Product", href: "/products/add" },
              { label: "Manage Products", href: "/products" },
              { label: "View Orders", href: "/orders" },
              { label: "Store Settings", href: "/settings" },
            ].map((action) => (
              <a
                key={action.label}
                href={action.href}
                className="flex items-center justify-between rounded-lg border border-border p-3 text-sm font-medium text-foreground transition hover:bg-hover"
              >
                {action.label}
                <ArrowUpRight size={17} />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border p-5">
          <div>
            <h2 className="font-semibold text-foreground">
              Recent Orders
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Latest customer orders
            </p>
          </div>
          <a
            href="/orders"
            className="text-sm font-medium text-primary hover:underline"
          >
            View All
          </a>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-hover text-muted-foreground">
              <tr>
                <th className="px-5 py-3 font-medium">Order ID</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {recentOrders.map((order) => (
                <tr key={order.id}>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-foreground">
                    {order.id}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-foreground">
                    {order.customer}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                    {order.date}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-medium text-foreground">
                    {order.amount}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        order.status === "Delivered"
                          ? "bg-green-100 text-green-700"
                          : order.status === "Pending"
                            ? "bg-orange-100 text-orange-700"
                            : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
