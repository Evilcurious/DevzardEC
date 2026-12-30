import Link from "next/link";
import { desc, ilike, or } from "drizzle-orm";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteMessage } from "@/lib/admin-actions";

export const metadata = { title: "Messages" };

function sanitize(q: string) {
  return q.replace(/[%_]/g, "").slice(0, 80);
}

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; deleted?: string }>;
}) {
  const { q = "", deleted } = await searchParams;
  const query = sanitize(q.trim());
  const filter = query
    ? or(
        ilike(messages.email, `%${query}%`),
        ilike(messages.name, `%${query}%`),
        ilike(messages.subject, `%${query}%`),
        ilike(messages.body, `%${query}%`),
      )
    : undefined;
  const rows = await db.select().from(messages).where(filter).orderBy(desc(messages.createdAt));

  return (
    <div>
      <AdminNotice deleted={deleted === "1"} />
      <form className="mb-6 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Search messages" className="field max-w-md" />
        <button type="submit" className="btn-outline">
          SEARCH
        </button>
      </form>
      {rows.length === 0 ? <p className="text-sm text-muted">No messages found.</p> : null}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">From</th>
              <th className="px-4 py-3">Subject</th>
              <th className="px-4 py-3">Received</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-ice">
                <td className="px-4 py-3">
                  {row.name}
                  <span className="block text-xs text-muted">{row.email}</span>
                </td>
                <td className="px-4 py-3">
                  <Link href={`/admin/messages/${row.id}`} className="text-navy hover:text-blue">
                    {row.subject}
                  </Link>
                </td>
                <td className="px-4 py-3 text-muted">{row.createdAt.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">
                  <DeleteButton action={deleteMessage.bind(null, row.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
