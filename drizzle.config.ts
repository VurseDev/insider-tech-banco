import { defineConfig } from "drizzle-kit";
import { env } from "./src/env";
import { randomUUIDv7 } from "bun";

export default defineConfig({
  schema: "./src/database/schema",
  out: "./src/database/migrations",
  dialect: "sqlite",
  dbCredentials: {
    url: env.DATABASE_URL,
  },

  casing: "snake_case",
});
