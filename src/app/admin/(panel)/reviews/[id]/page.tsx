import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { ReviewForm } from "@/components/admin/AdminForms";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteReview } from "@/lib/admin-actions";

export const metadata = { title: "Edit review" };

export default async function EditReviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const reviewId = Number(id);
  if (!Number.isFinite(reviewId)) notFound();
  const [review] = await db.select().from(reviews).where(eq(reviews.id, reviewId)).limit(1);
  if (!review) notFound();

  return (
    <div>
      <AdminNotice saved={saved === "1"} />
      <div className="mb-4">
        <DeleteButton action={deleteReview.bind(null, review.id)} label="Delete review" />
      </div>
      <ReviewForm review={review} />
    </div>
  );
}
