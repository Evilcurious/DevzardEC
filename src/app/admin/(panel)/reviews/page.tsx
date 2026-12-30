import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteReview } from "@/lib/admin-actions";

export const metadata = { title: "Reviews" };

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; deleted?: string }>;
}) {
  const { saved, deleted } = await searchParams;
  const rows = await db.select().from(reviews).orderBy(desc(reviews.id));

  return (
    <div>
      <AdminNotice saved={saved === "1"} deleted={deleted === "1"} />
      <div className="mb-6 flex justify-end">
        <Link href="/admin/reviews/new" className="btn-primary">
          ADD REVIEW
        </Link>
      </div>
      {rows.length === 0 ? <p className="text-sm text-muted">No reviews yet.</p> : null}
      <div className="space-y-4">
        {rows.map((r) => (
          <article key={r.id} className="flex gap-4 rounded-xl border border-line bg-white p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={r.image} alt="" className="h-20 w-16 object-cover" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-navy">{r.name}</p>
              <p className="text-xs text-muted">
                {r.productName} · {"★".repeat(r.rating)} {r.verified ? "· Verified" : ""}
              </p>
              <p className="mt-2 line-clamp-2 text-sm text-muted">{r.quote}</p>
              <div className="mt-3 flex gap-4">
                <Link href={`/admin/reviews/${r.id}`} className="text-sm text-blue">
                  Edit
                </Link>
                <DeleteButton action={deleteReview.bind(null, r.id)} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
