
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { CURRENCIES, formatMoney } from "@/lib/currency";
import { updateOrderStatus } from "@/lib/admin-actions";
import { CancelOrderButton } from "@/components/admin/CancelOrderButton";
import type { CartItem } from "@/lib/types";

export const metadata = { title: "Order detail" };

function asItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];

  return value.filter((item): item is CartItem => {
    if (!item || typeof item !== "object") return false;

    const row = item as CartItem;

    return (
      typeof row.slug === "string" &&
      typeof row.name === "string" &&
      typeof row.quantity === "number"
    );
  });
}

const STATUSES = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = Number(id);

  if (!Number.isFinite(orderId)) {
    notFound();
  }

  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);

  if (!order) {
    notFound();
  }

  const items = asItems(order.items);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-medium text-navy">Items</h2>

        <ul className="mt-4 space-y-4">
          {items.length === 0 ? (
            <li className="text-sm text-muted">
              No line items stored on this order.
            </li>
          ) : null}

          {items.map((item) => (
            <li key={item.slug} className="flex gap-3 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {item.image ? (
                <img
                  src={item.image}
                  alt=""
                  className="h-16 w-14 object-cover"
                />
              ) : null}

              <div className="flex-1">
                <p className="text-navy">{item.name}</p>
                <p className="text-muted">
                  Qty {item.quantity} ·{" "}
                  {formatMoney(item.pricePkr, CURRENCIES.PKR)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <aside className="space-y-4 rounded-xl border border-line bg-white p-6">
        <p className="text-xs tracking-[0.16em] text-muted">
          ORDER #{order.id}
        </p>

        <p className="text-navy">{order.name}</p>

        <p className="text-sm text-muted">{order.email}</p>

        <p className="text-sm text-muted">{order.phone}</p>

        <p className="text-sm text-muted">
          {order.address}
          <br />
          {order.city}
        </p>

        <p className="text-sm">
          Subtotal {formatMoney(order.subtotalPkr, CURRENCIES.PKR)} ·{" "}
          {order.currency}
        </p>

        <form
          action={updateOrderStatus.bind(null, order.id)}
          className="space-y-3"
        >
          <label className="block text-xs text-muted">
            Status

            <select
              name="status"
              defaultValue={order.status}
              className="field mt-1"
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>

          <button type="submit" className="btn-primary w-full">
            UPDATE STATUS
          </button>
        </form>

        <div className="mt-3">
          <CancelOrderButton
            orderId={order.id}
            disabled={order.status === "cancelled"}
          />
        </div>
      </aside>
    </div>
  );
}