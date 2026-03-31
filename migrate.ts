import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { db } from "./src/database/client";

await migrate(db, { migrationsFolder: "./src/database/migrations" });

console.log("Migration completed");