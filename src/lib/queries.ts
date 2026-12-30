import { db } from "@/db";
import { collections, products, reviews, stores } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { seedIfEmpty } from "./seed";
import type { Collection, Product, Review, Store } from "./types";

function mapProduct(row: typeof products.$inferSelect): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    pricePkr: row.pricePkr,
    compareAtPkr: row.compareAtPkr,
    category: row.category,
    collectionSlug: row.collectionSlug,
    images: row.images ?? [],
    isBestSeller: row.isBestSeller,
    isNew: row.isNew,
    isSale: row.isSale,
    inStock: row.inStock,
  };
}

export async function getCatalog() {
  await seedIfEmpty();
  const [productRows, collectionRows, reviewRows, storeRows] = await Promise.all([
    db.select().from(products).orderBy(asc(products.id)),
    db.select().from(collections).orderBy(asc(collections.id)),
    db.select().from(reviews).orderBy(asc(reviews.id)),
    db.select().from(stores).orderBy(asc(stores.id)),
  ]);

  return {
    products: productRows.map(mapProduct),
    collections: collectionRows as Collection[],
    reviews: reviewRows as Review[],
    stores: storeRows as Store[],
  };
}

export async function getProducts() {
  const { products } = await getCatalog();
  return products;
}

export async function getProductBySlug(slug: string) {
  await seedIfEmpty();
  const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return rows[0] ? mapProduct(rows[0]) : null;
}

export async function getCollectionBySlug(slug: string) {
  await seedIfEmpty();
  const rows = await db.select().from(collections).where(eq(collections.slug, slug)).limit(1);
  return (rows[0] as Collection | undefined) ?? null;
}

export async function searchProducts(query: string) {
  const q = query.trim().toLowerCase();
  const all = await getProducts();
  if (!q) return all.slice(0, 8);
  return all.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.collectionSlug.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q),
  );
}
