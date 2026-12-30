import Link from "next/link";
import { and, desc, eq, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteProduct, toggleProductFlag } from "@/lib/admin-actions";
import { CURRENCIES, formatMoney } from "@/lib/currency";

export const metadata = { title: "Products" };

function sanitize(q: string) {
  return q.replace(/[%_]/g, "").slice(0, 80);
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filter?: string; saved?: string; deleted?: string }>;
}) {
  const { q = "", filter = "all", saved, deleted } = await searchParams;
  const query = sanitize(q.trim());

  const conditions = [];
  if (query) {
    conditions.push(
      or(
        ilike(products.name, `%${query}%`),
        ilike(products.slug, `%${query}%`),
        ilike(products.category, `%${query}%`),
      ),
    );
  }
  if (filter === "best") conditions.push(eq(products.isBestSeller, true));
  if (filter === "new") conditions.push(eq(products.isNew, true));
  if (filter === "sale") conditions.push(eq(products.isSale, true));
  if (filter === "out") conditions.push(eq(products.inStock, false));

  let rows: (typeof products.$inferSelect)[] = [];
  let error: string | null = null;
  try {
    const filtered = conditions.length ? and(...conditions) : undefined;
    rows = await db
      .select()
      .from(products)
      .where(filtered)
      .orderBy(desc(products.id));
  } catch {
    error = "Could not load products.";
  }

  const filters = [
    { id: "all", label: "All" },
    { id: "best", label: "Best sellers" },
    { id: "new", label: "New" },
    { id: "sale", label: "Sale" },
    { id: "out", label: "Out of stock" },
  ];

  return (
    <div>
      <AdminNotice saved={saved === "1"} deleted={deleted === "1"} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <form className="flex flex-wrap gap-2">
          <input name="q" defaultValue={q} placeholder="Search products" className="field w-64" />
          <input type="hidden" name="filter" value={filter} />
          <button type="submit" className="btn-outline">
            SEARCH
          </button>
        </form>
        <Link href="/admin/products/new" className="btn-primary">
          NEW PRODUCT
        </Link>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((f) => (
          <Link
            key={f.id}
            href={`/admin/products?filter=${f.id}${query ? `&q=${encodeURIComponent(query)}` : ""}`}
            className={`rounded-full px-3 py-1 text-xs ${
              filter === f.id ? "bg-navy text-white" : "bg-white text-navy border border-line"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>
      {error ? <p className="text-sm text-red-800">{error}</p> : null}
      {rows.length === 0 && !error ? <p className="text-sm text-muted">No products match this view.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Flags</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className="border-t border-ice align-top">
                <td className="px-4 py-3">
                  <Link href={`/admin/products/${p.id}`} className="font-medium text-navy hover:text-blue">
                    {p.name}
                  </Link>
                  <p className="text-xs text-muted">
                    {p.category} · {p.slug}
                  </p>
                </td>
                <td className="px-4 py-3">{formatMoney(p.pricePkr, CURRENCIES.PKR)}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1">
                    <form action={toggleProductFlag.bind(null, p.id, "isBestSeller")}>
                      <button type="submit" className={`rounded px-2 py-0.5 text-[10px] ${p.isBestSeller ? "bg-navy text-white" : "bg-ice text-muted"}`}>
                        Best
                      </button>
                    </form>
                    <form action={toggleProductFlag.bind(null, p.id, "isNew")}>
                      <button type="submit" className={`rounded px-2 py-0.5 text-[10px] ${p.isNew ? "bg-navy text-white" : "bg-ice text-muted"}`}>
                        New
                      </button>
                    </form>
                    <form action={toggleProductFlag.bind(null, p.id, "isSale")}>
                      <button type="submit" className={`rounded px-2 py-0.5 text-[10px] ${p.isSale ? "bg-navy text-white" : "bg-ice text-muted"}`}>
                        Sale
                      </button>
                    </form>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <form action={toggleProductFlag.bind(null, p.id, "inStock")}>
                    <button type="submit" className={`text-xs ${p.inStock ? "text-navy" : "text-red-700"}`}>
                      {p.inStock ? "In stock" : "Out of stock"}
                    </button>
                  </form>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex justify-end gap-3">
                    <Link href={`/admin/products/${p.id}`} className="text-sm text-blue">
                      Edit
                    </Link>
                    <DeleteButton action={deleteProduct.bind(null, p.id)} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
