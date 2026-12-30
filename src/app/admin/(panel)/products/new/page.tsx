import { db } from "@/db";
import { collections } from "@/db/schema";
import { ProductForm } from "@/components/admin/AdminForms";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  const collectionRows = await db.select().from(collections);
  return <ProductForm collections={collectionRows} />;
}
