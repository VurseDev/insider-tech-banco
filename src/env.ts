import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().refine((url) => url.startsWith("postgresql://") || url.startsWith("file:") || url.startsWith("sqlite:"), {
    message: "DATABASE_URL must start with postgresql://, file:, or sqlite:",
  }),
});

export const env = envSchema.parse(Bun.env);
