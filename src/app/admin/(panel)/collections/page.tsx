import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { collections } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteCollection } from "@/lib/admin-actions";

export const metadata = { title: "Collections" };

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const rows = await db.select().from(collections).orderBy(desc(collections.id));

  return (
    <div>
      <AdminNotice saved={saved === "1"} deleted={deleted === "1"} />
      <div className="mb-6 flex justify-end">
        <Link href="/admin/collections/new" className="btn-primary">
          NEW COLLECTION
        </Link>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted">No collections yet.</p> : null}
      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((c) => (
          <article key={c.id} className="overflow-hidden rounded-xl border border-line bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.image} alt="" className="h-36 w-full object-cover" />
            <div className="p-4">
              <h2 className="font-medium text-navy">{c.name}</h2>
              <p className="mt-1 text-xs text-muted">{c.slug}</p>
              <p className="mt-2 line-clamp-2 text-sm text-muted">{c.description}</p>
              <div className="mt-4 flex gap-4">
                <Link href={`/admin/collections/${c.id}`} className="text-sm text-blue">
                  Edit
                </Link>
                <DeleteButton action={deleteCollection.bind(null, c.id)} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
