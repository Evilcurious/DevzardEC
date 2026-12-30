// Replaces products, collections, reviews and stores in an existing database with the
// catalogue in src/lib/seed-data.ts. Orders, messages and subscribers are not touched.
// Needs Node 22.18 or newer. Usage: npm run db:replace-catalogue -- --yes
import dotenv from "dotenv";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { collections, products, reviews, stores } from "../src/db/schema.ts";
import { collectionSeed, productSeed, reviewSeed } from "../src/lib/seed-data.ts";

dotenv.config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

try {
  const existing = await db.select({ name: products.name }).from(products);
  if (!process.argv.includes("--yes")) {
    console.log(`This deletes the ${existing.length} current products and all collections, reviews and stores,`);
    console.log(`then adds ${productSeed.length} products. Run again with "-- --yes" to continue.`);
  } else {
    await db.transaction(async (tx) => {
      for (const table of [products, collections, reviews, stores]) await tx.delete(table);
      await tx.insert(collections).values(collectionSeed);
      await tx.insert(products).values(productSeed);
      await tx.insert(reviews).values(reviewSeed);
    });
    console.log(`Done: ${existing.length} products replaced with ${productSeed.length}.`);
  }
} finally {
  await pool.end();
}
