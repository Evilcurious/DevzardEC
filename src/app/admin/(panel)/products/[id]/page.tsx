import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { collections, products } from "@/db/schema";
import { ProductForm } from "@/components/admin/AdminForms";
import { AdminNotice, DeleteButton } from "@/components/admin/AdminShell";
import { deleteProduct } from "@/lib/admin-actions";

export const metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  const productId = Number(id);
  if (!Number.isFinite(productId)) notFound();
  const [product] = await db.select().from(products).where(eq(products.id, productId)).limit(1);
  if (!product) notFound();
  const collectionRows = await db.select().from(collections);

  return (
    <div>
      <AdminNotice saved={saved === "1"} />
      <div className="mb-4">
        <DeleteButton action={deleteProduct.bind(null, product.id)} label="Delete product" />
      </div>
      <ProductForm product={{ ...product, images: product.images ?? [] }} collections={collectionRows} />
    </div>
  );
}
