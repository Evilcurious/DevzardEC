import { db } from "@/db";
import { collections, products, reviews } from "@/db/schema";
import { collectionSeed, productSeed, reviewSeed } from "./seed-data";

let seeded = false;

export async function seedIfEmpty() {
  if (seeded) return;
  const existing = await db.select({ id: products.id }).from(products).limit(1);
  if (existing.length > 0) {
    seeded = true;
    return;
  }

  // Several requests can arrive while the database is still empty. Reviews have no unique
  // column, so only the request that added the products adds them.
  await db.transaction(async (tx) => {
    await tx.insert(collections).values(collectionSeed).onConflictDoNothing();
    const added = await tx
      .insert(products)
      .values(productSeed)
      .onConflictDoNothing()
      .returning({ id: products.id });
    if (added.length > 0) await tx.insert(reviews).values(reviewSeed);
  });
  seeded = true;
}
