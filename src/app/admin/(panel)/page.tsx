import Link from "next/link";
import { count, desc, sum } from "drizzle-orm";
import { db } from "@/db";
import {
  messages,
  newsletterSubscribers,
  orders,
  products,
  reviews,
  stores,
} from "@/db/schema";
import { formatMoney, CURRENCIES } from "@/lib/currency";

export const metadata = { title: "Dashboard" };

export default async function AdminDashboardPage() {
  let productCount = 0;
  let orderCount = 0;
  let revenue = 0;
  let subscriberCount = 0;
  let reviewCount = 0;
  let messageCount = 0;
  let storeCount = 0;
  let recentOrders: { id: number; name: string; email: string; subtotalPkr: number; status: string; createdAt: Date }[] =
    [];
  let error: string | null = null;

  try {
    const [
      productRows,
      orderRows,
      revenueRows,
      subscriberRows,
      reviewRows,
      messageRows,
      storeRows,
      latest,
    ] = await Promise.all([
      db.select({ value: count() }).from(products),
      db.select({ value: count() }).from(orders),
      db.select({ value: sum(orders.subtotalPkr) }).from(orders),
      db.select({ value: count() }).from(newsletterSubscribers),
      db.select({ value: count() }).from(reviews),
      db.select({ value: count() }).from(messages),
      db.select({ value: count() }).from(stores),
      db.select().from(orders).orderBy(desc(orders.createdAt)).limit(6),
    ]);
    productCount = Number(productRows[0]?.value ?? 0);
    orderCount = Number(orderRows[0]?.value ?? 0);
    revenue = Number(revenueRows[0]?.value ?? 0);
    subscriberCount = Number(subscriberRows[0]?.value ?? 0);
    reviewCount = Number(reviewRows[0]?.value ?? 0);
    messageCount = Number(messageRows[0]?.value ?? 0);
    storeCount = Number(storeRows[0]?.value ?? 0);
    recentOrders = latest;
  } catch {
    error = "Could not load dashboard statistics from the database.";
  }

  const cards = [
    { label: "Total products", value: String(productCount), href: "/admin/products" },
    { label: "Total orders", value: String(orderCount), href: "/admin/orders" },
    { label: "Total revenue", value: formatMoney(revenue, CURRENCIES.PKR), href: "/admin/orders" },
    { label: "Newsletter subscribers", value: String(subscriberCount), href: "/admin/subscribers" },
    { label: "Reviews", value: String(reviewCount), href: "/admin/reviews" },
    { label: "Contact messages", value: String(messageCount), href: "/admin/messages" },
    { label: "Stores", value: String(storeCount), href: "/admin/stores" },
  ];

  return (
    <div>
      {error ? <p className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.label} href={card.href} className="rounded-xl border border-line bg-white p-5 hover:border-blue">
            <p className="text-xs tracking-[0.16em] text-muted">{card.label.toUpperCase()}</p>
            <p className="mt-2 font-display text-3xl text-navy">{card.value}</p>
          </Link>
        ))}
      </div>
      <section className="mt-10 rounded-xl border border-line bg-white">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-medium text-navy">Recent orders</h2>
          <Link href="/admin/orders" className="text-xs tracking-wider text-blue">
            VIEW ALL
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="px-5 py-8 text-sm text-muted">No orders yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-xs tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3">ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-t border-ice">
                  <td className="px-5 py-3">
                    <Link href={`/admin/orders/${order.id}`} className="text-blue">
                      #{order.id}
                    </Link>
                  </td>
                  <td className="px-5 py-3">
                    {order.name}
                    <span className="block text-xs text-muted">{order.email}</span>
                  </td>
                  <td className="px-5 py-3">{formatMoney(order.subtotalPkr, CURRENCIES.PKR)}</td>
                  <td className="px-5 py-3 capitalize">{order.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
