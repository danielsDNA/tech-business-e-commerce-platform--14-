import type { Metadata } from "next";
import Link from "next/link";
import { sql, desc, eq, and, lte } from "drizzle-orm";
import { ArrowUpRight, Boxes, CircleDollarSign, ClipboardList, Inbox, PackageSearch, ShoppingCart, TrendingUp } from "lucide-react";
import { db } from "@/db";
import { messages, orderItems, orders, products, projects, serviceRequests, services } from "@/db/schema";
import { formatDateTime, ORDER_STATUS_LABELS } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Business overview",
  robots: { index: false, follow: false },
};

async function safe<T>(runner: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await runner();
  } catch {
    return fallback;
  }
}

export default async function AdminOverviewPage() {
  const settings = await getSettings();
  const cash = (amount: number) => formatMoney(amount, settings.brand);
  const [
    revenue,
    orderCounts,
    productStats,
    requestStats,
    messageStats,
    contentStats,
    recentOrders,
    lowStock,
    bestSellers,
    recentRequests,
  ] = await Promise.all([
    safe(async () => {
      const rows = await db
        .select({
          paid: sql<number>`COALESCE(SUM(CASE WHEN ${orders.paymentStatus} = 'paid' THEN ${orders.total} ELSE 0 END), 0)::int`,
          pending: sql<number>`COALESCE(SUM(CASE WHEN ${orders.paymentStatus} <> 'paid' AND ${orders.status} <> 'cancelled' THEN ${orders.total} ELSE 0 END), 0)::int`,
        })
        .from(orders);
      return rows[0] ?? { paid: 0, pending: 0 };
    }, { paid: 0, pending: 0 }),
    safe(async () => {
      const rows = await db
        .select({
          total: sql<number>`count(*)::int`,
          pending: sql<number>`count(*) FILTER (WHERE ${orders.status} = 'pending')::int`,
          completed: sql<number>`count(*) FILTER (WHERE ${orders.status} = 'completed')::int`,
        })
        .from(orders);
      return rows[0] ?? { total: 0, pending: 0, completed: 0 };
    }, { total: 0, pending: 0, completed: 0 }),
    safe(async () => {
      const rows = await db
        .select({
          total: sql<number>`count(*)::int`,
          low: sql<number>`count(*) FILTER (WHERE ${products.stock} <= 5)::int`,
          value: sql<number>`COALESCE(SUM(${products.price} * ${products.stock}), 0)::int`,
        })
        .from(products);
      return rows[0] ?? { total: 0, low: 0, value: 0 };
    }, { total: 0, low: 0, value: 0 }),
    safe(async () => {
      const rows = await db
        .select({
          total: sql<number>`count(*)::int`,
          newCount: sql<number>`count(*) FILTER (WHERE ${serviceRequests.status} = 'new')::int`,
        })
        .from(serviceRequests);
      return rows[0] ?? { total: 0, newCount: 0 };
    }, { total: 0, newCount: 0 }),
    safe(async () => {
      const rows = await db
        .select({
          total: sql<number>`count(*)::int`,
          newCount: sql<number>`count(*) FILTER (WHERE ${messages.status} = 'new')::int`,
        })
        .from(messages);
      return rows[0] ?? { total: 0, newCount: 0 };
    }, { total: 0, newCount: 0 }),
    safe(async () => {
      const [serviceCount, projectCount] = await Promise.all([
        db.select({ count: sql<number>`count(*)::int` }).from(services),
        db.select({ count: sql<number>`count(*)::int` }).from(projects),
      ]);
      return { services: serviceCount[0]?.count ?? 0, projects: projectCount[0]?.count ?? 0 };
    }, { services: 0, projects: 0 }),
    safe(() => db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6), []),
    safe(
      () =>
        db
          .select({ id: products.id, name: products.name, stock: products.stock, sku: products.sku })
          .from(products)
          .where(and(lte(products.stock, 5), eq(products.isPublished, true)))
          .orderBy(products.stock)
          .limit(5),
      [],
    ),
    safe(
      () =>
        db
          .select({
            name: orderItems.name,
            units: sql<number>`SUM(${orderItems.quantity})::int`,
            revenue: sql<number>`SUM(${orderItems.lineTotal})::int`,
          })
          .from(orderItems)
          .groupBy(orderItems.name)
          .orderBy(desc(sql`SUM(${orderItems.quantity})`))
          .limit(5),
      [],
    ),
    safe(() => db.select().from(serviceRequests).orderBy(desc(serviceRequests.createdAt)).limit(4), []),
  ]);

  const kpis = [
    { label: "Verified revenue", value: cash(revenue.paid), Icon: CircleDollarSign, note: "Paid orders only" },
    { label: "Outstanding value", value: cash(revenue.pending), Icon: TrendingUp, note: "Awaiting payment" },
    { label: "Orders", value: String(orderCounts.total), Icon: ShoppingCart, note: `${orderCounts.pending} pending · ${orderCounts.completed} completed` },
    { label: "New requests", value: String(requestStats.newCount), Icon: ClipboardList, note: `${requestStats.total} total` },
    { label: "New inquiries", value: String(messageStats.newCount), Icon: Inbox, note: `${messageStats.total} total` },
    { label: "Stock value", value: cash(productStats.value), Icon: Boxes, note: `${productStats.total} products · ${productStats.low} low` },
    { label: "Services live", value: String(contentStats.services), Icon: PackageSearch, note: "Published & drafts" },
    { label: "Projects", value: String(contentStats.projects), Icon: ArrowUpRight, note: "Portfolio entries" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Overview</p>
          <h1 className="display-sm mt-2 text-3xl md:text-4xl">Business at a glance</h1>
          <p className="mt-1.5 text-xs text-muted">Revenue separates verified payments from outstanding orders.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/control-room/products?new=1" className="btn btn-primary btn-sm">Add product</Link>
          <Link href="/control-room/settings" className="btn btn-outline btn-sm">Edit website</Link>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, note, Icon }) => (
          <div key={label} className="card p-4">
            <div className="flex items-center justify-between">
              <p className="text-[10px] uppercase tracking-[0.16em] text-muted">{label}</p>
              <Icon className="h-4 w-4 text-accent/70" />
            </div>
            <p className="mt-3 font-display text-xl tracking-tight">{value}</p>
            <p className="mt-1 text-[10px] text-muted">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="font-display text-sm">Recent orders</h2>
            <Link href="/control-room/orders" className="text-[11px] text-muted hover:text-accent">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-2/60 text-[10px] uppercase tracking-[0.12em] text-muted">
                <tr>
                  <th className="px-4 py-2.5">Reference</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Total</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Placed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-2/40">
                    <td className="px-4 py-2.5">
                      <Link href={`/control-room/orders?view=${order.id}`} className="text-accent hover:underline">{order.reference}</Link>
                    </td>
                    <td className="px-4 py-2.5">{order.customerName}</td>
                    <td className="px-4 py-2.5">{cash(order.total)}</td>
                    <td className="px-4 py-2.5">{ORDER_STATUS_LABELS[order.status] ?? order.status}</td>
                    <td className="px-4 py-2.5 text-muted">{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
                {!recentOrders.length ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-muted">No orders yet · share your store link to get started.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-4">
            <h2 className="font-display text-sm">Low stock</h2>
            <ul className="mt-3 space-y-2">
              {lowStock.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-2 text-xs">
                  <Link href={`/control-room/products?edit=${item.id}`} className="truncate text-muted hover:text-accent">{item.name}</Link>
                  <span className={`badge ${item.stock === 0 ? "badge-danger" : "badge-info"}`}>{item.stock}</span>
                </li>
              ))}
              {!lowStock.length ? <li className="text-xs text-muted">All products are well stocked.</li> : null}
            </ul>
          </div>
          <div className="card p-4">
            <h2 className="font-display text-sm">Best sellers</h2>
            <ul className="mt-3 space-y-2">
              {bestSellers.map((item) => (
                <li key={item.name} className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate text-muted">{item.name}</span>
                  <span>{item.units} sold</span>
                </li>
              ))}
              {!bestSellers.length ? <li className="text-xs text-muted">Sales data will appear here.</li> : null}
            </ul>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <h2 className="font-display text-sm">Latest service requests</h2>
          <Link href="/control-room/service-requests" className="text-[11px] text-muted hover:text-accent">Manage</Link>
        </div>
        <div className="divide-y divide-line">
          {recentRequests.map((request) => (
            <div key={request.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs">
              <div>
                <p className="text-ink">{request.name} · <span className="text-muted">{request.phone}</span></p>
                <p className="mt-0.5 line-clamp-1 text-muted">{request.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`badge ${request.status === "new" ? "badge-info" : "badge-neutral"}`}>{ORDER_STATUS_LABELS[request.status] ?? request.status}</span>
                <Link href={`/control-room/service-requests?edit=${request.id}`} className="text-accent hover:underline">Open</Link>
              </div>
            </div>
          ))}
          {!recentRequests.length ? <p className="px-4 py-8 text-center text-xs text-muted">No service requests yet.</p> : null}
        </div>
      </div>
    </div>
  );
}
