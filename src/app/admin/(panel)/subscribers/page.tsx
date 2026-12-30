import { desc, ilike } from "drizzle-orm";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteSubscriber } from "@/lib/admin-actions";

export const metadata = { title: "Subscribers" };

function sanitize(q: string) {
  return q.replace(/[%_]/g, "").slice(0, 80);
}

export default async function AdminSubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; deleted?: string }>;
}) {
  const { q = "", deleted } = await searchParams;
  const query = sanitize(q.trim());
  const rows = await db
    .select()
    .from(newsletterSubscribers)
    .where(query ? ilike(newsletterSubscribers.email, `%${query}%`) : undefined)
    .orderBy(desc(newsletterSubscribers.createdAt));

  return (
    <div>
      <AdminNotice deleted={deleted === "1"} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <form className="flex gap-2">
          <input name="q" defaultValue={q} placeholder="Search email" className="field w-64" />
          <button type="submit" className="btn-outline">
            SEARCH
          </button>
        </form>
        <a href="/admin/subscribers/export" className="btn-primary">
          EXPORT CSV
        </a>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted">No subscribers found.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-ice">
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3 text-muted">{row.createdAt.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">
                  <DeleteButton action={deleteSubscriber.bind(null, row.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
