import Link from "next/link";
import { desc, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { CURRENCIES, formatMoney } from "@/lib/currency";

export const metadata = { title: "Orders" };

function sanitize(q: string) {
  return q.replace(/[%_]/g, "").slice(0, 80);
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = sanitize(q.trim());
  const filter = query
    ? or(
        ilike(orders.email, `%${query}%`),
        ilike(orders.name, `%${query}%`),
        ilike(orders.phone, `%${query}%`),
        ilike(orders.city, `%${query}%`),
        ilike(orders.status, `%${query}%`),
      )
    : undefined;

  const rows = await db.select().from(orders).where(filter).orderBy(desc(orders.createdAt));

  return (
    <div>
      <form className="mb-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, email, city, status" className="field max-w-md" />
        <button type="submit" className="btn-outline">
          SEARCH
        </button>
      </form>
      {rows.length === 0 ? <p className="text-sm text-muted">No orders found.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((order) => (
              <tr key={order.id} className="border-t border-ice">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${order.id}`} className="text-blue">
                    #{order.id}
                  </Link>
                  <p className="text-xs text-muted">{order.createdAt.toLocaleString()}</p>
                </td>
                <td className="px-4 py-3">
                  {order.name}
                  <span className="block text-xs text-muted">{order.email}</span>
                </td>
                <td className="px-4 py-3">{order.city}</td>
                <td className="px-4 py-3">
                  {formatMoney(order.subtotalPkr, CURRENCIES.PKR)}
                  <span className="block text-xs text-muted">{order.currency}</span>
                </td>
                <td className="px-4 py-3 capitalize">{order.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
