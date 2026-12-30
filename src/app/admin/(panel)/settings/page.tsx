import { count } from "drizzle-orm";
import { db } from "@/db";
import { collections, products } from "@/db/schema";
import { CURRENCY_LIST } from "@/lib/currency";
import { requireAdmin } from "@/lib/admin-auth";

export const metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const session = await requireAdmin();
  const [productCount] = await db.select({ value: count() }).from(products);
  const [collectionCount] = await db.select({ value: count() }).from(collections);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-medium text-navy">Admin account</h2>
        <p className="mt-3 text-sm text-muted">Signed in as</p>
        <p className="text-navy">{session.email}</p>
        <p className="mt-4 text-sm text-muted">
          Credentials are read from server environment variables (<code>ADMIN_EMAIL</code>,{" "}
          <code>ADMIN_PASSWORD</code>, <code>ADMIN_SESSION_SECRET</code>) and are never sent to the browser.
        </p>
      </section>
      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="font-medium text-navy">Catalog</h2>
        <p className="mt-3 text-sm text-muted">{Number(productCount.value)} products</p>
        <p className="text-sm text-muted">{Number(collectionCount.value)} collections</p>
        <p className="mt-4 text-sm text-muted">
          Product and collection edits write to the existing PostgreSQL tables used by the storefront. No second
          catalog is maintained.
        </p>
      </section>
      <section className="rounded-xl border border-line bg-white p-6 lg:col-span-2">
        <h2 className="font-medium text-navy">Storefront currencies</h2>
        <p className="mt-2 text-sm text-muted">
          Exchange rates are configured in code for the storefront prototype and are shown here read-only.
        </p>
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-xs tracking-wide text-muted">
            <tr>
              <th className="py-2">Currency</th>
              <th className="py-2">Symbol</th>
              <th className="py-2">Rate from PKR</th>
            </tr>
          </thead>
          <tbody>
            {CURRENCY_LIST.map((c) => (
              <tr key={c.code} className="border-t border-ice">
                <td className="py-2">
                  {c.flag} {c.code}
                </td>
                <td className="py-2">{c.symbol}</td>
                <td className="py-2">{c.rateFromPkr}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
