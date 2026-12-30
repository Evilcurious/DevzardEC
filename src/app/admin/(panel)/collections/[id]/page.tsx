import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { collections } from "@/db/schema";
import { CollectionForm } from "@/components/admin/AdminForms";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteCollection } from "@/lib/admin-actions";

export const metadata = { title: "Edit collection" };

export default async function EditCollectionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const collectionId = Number(id);
  if (!Number.isFinite(collectionId)) notFound();
  const [collection] = await db.select().from(collections).where(eq(collections.id, collectionId)).limit(1);
  if (!collection) notFound();

  return (
    <div>
      <AdminNotice saved={saved === "1"} />
      <div className="mb-4">
        <DeleteButton action={deleteCollection.bind(null, collection.id)} label="Delete collection" />
      </div>
      <CollectionForm collection={collection} />
    </div>
  );
}
