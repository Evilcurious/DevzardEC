// Runs before every build. Creates any missing tables from the SQL files in drizzle/.
// The first file uses IF NOT EXISTS, so databases that already have the tables keep their data.
// After changing src/db/schema.ts, run `npx drizzle-kit generate` to add the next file.
import dotenv from "dotenv";
import pg from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";

dotenv.config({ path: ".env.local", quiet: true });

if (!process.env.DATABASE_URL) {
  console.error(
    "\nDATABASE_URL is not set, so the store has no database to use.\n" +
      "On Vercel: open the project, connect a Postgres database under Storage\n" +
      "(or add DATABASE_URL under Settings > Environment Variables), then redeploy.\n",
  );
  process.exit(1);
}

for (const name of ["ADMIN_EMAIL", "ADMIN_PASSWORD", "ADMIN_SESSION_SECRET"]) {
  if (!process.env[name]) console.warn(`Warning: ${name} is not set, so admin login will not work.`);
}

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 15_000 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "drizzle" });
  console.log("Database tables are ready.");
} catch (error) {
  const cause = error?.cause ?? error;
  console.error("Could not set up the database:", cause.message || cause.code || cause);
  process.exitCode = 1;
} finally {
  await pool.end();
}
