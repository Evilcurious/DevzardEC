import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { stores } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteStore } from "@/lib/admin-actions";

export const metadata = { title: "Stores" };

export default async function AdminStoresPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const rows = await db.select().from(stores).orderBy(desc(stores.id));

  return (
    <div>
      <AdminNotice saved={saved === "1"} deleted={deleted === "1"} />
      <div className="mb-6 flex justify-end">
        <Link href="/admin/stores/new" className="btn-primary">
          ADD STORE
        </Link>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((s) => (
          <article key={s.id} className="rounded-xl border border-line bg-white p-4">
            <h2 className="font-medium text-navy">{s.city}</h2>
            <p className="mt-1 text-sm text-muted">{s.address}</p>
            <p className="mt-1 text-xs text-muted">{s.hours}</p>
            <p className="mt-1 text-xs text-muted">{s.phone}</p>
            <div className="mt-4 flex gap-4">
              <Link href={`/admin/stores/${s.id}`} className="text-sm text-blue">
                Edit
              </Link>
              <DeleteButton action={deleteStore.bind(null, s.id)} />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
