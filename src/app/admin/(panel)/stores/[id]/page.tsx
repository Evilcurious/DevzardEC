import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { stores } from "@/db/schema";
import { StoreForm } from "@/components/admin/AdminForms";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteStore } from "@/lib/admin-actions";

export const metadata = { title: "Edit store" };

export default async function EditStorePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const storeId = Number(id);
  if (!Number.isFinite(storeId)) notFound();
  const [store] = await db.select().from(stores).where(eq(stores.id, storeId)).limit(1);
  if (!store) notFound();

  return (
    <div>
      <AdminNotice saved={saved === "1"} />
      <div className="mb-4">
        <DeleteButton action={deleteStore.bind(null, store.id)} label="Delete store" />
      </div>
      <StoreForm store={store} />
    </div>
  );
}
