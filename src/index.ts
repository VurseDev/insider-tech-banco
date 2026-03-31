import { Elysia } from "elysia";
import { z } from "zod";
import { openapi } from "@elysiajs/openapi";
import { betterAuth } from "better-auth";
import { auth } from "./auth";
import { openAPI } from "better-auth/plugins";
import { betterAuthPlugin, OpenAPI } from "./http/plugins/better-auth";
import { db } from "./database/client";
import { users } from "./database/schema/users";
import { eq } from "drizzle-orm";

const app = new Elysia()
  .use(
    openapi({
      documentation: {
        components: await OpenAPI.components,
        paths: await OpenAPI.getPaths(),
      },
    }),
  )
  .get("/", () => "Hello Elysia")
  .use(betterAuthPlugin)
  .get(
    "/users/:id",
    ({ params, user }) => {
      const userId = params.id;
      const authenticatedUserName = user.name;
      console.log({ authenticatedUserName });
      return { id: userId };
    },
    {
      auth: true,
      detail: {
        summary: "Search an User by its ID.",
        tags: ["users"],
      },
      params: z.object({
        id: z.string(),
      }),
      response: {
        200: z.object({
          id: z.string(),
        }),
      },
    },
  )
  .post(
    "/account/create",
    async ({ body }) => {
      const { name, email, password } = body;
      try {
        const result = await auth.api.signUpEmail({
          body: { name, email, password },
        });
        return { success: true, user: result.user, token: result.token };
      } catch (error) {
        return { success: false, error: (error as Error).message };
      }
    },
    {
      detail: {
        summary: "Create a new user account.",
        tags: ["account"],
      },
      body: z.object({
        name: z.string(),
        email: z.string().email(),
        password: z.string().min(8),
      }),
      response: {
        200: z.object({
          success: z.boolean(),
          user: z.any().optional(),
          token: z.any().optional(),
          error: z.string().optional(),
        }),
      },
    },
  )
  .get("/users/:id/money",
    async ({ params, user }) => {
      if (!user) {
        return { success: false, error: "Unauthorized" };
      }
      if (params.id !== user.id) {
        return { success: false, error: "Forbidden" };
      }
      const userData = await db.select({ money: users.money }).from(users).where(eq(users.id, user.id)).limit(1);
      if (userData.length === 0) {
        return { success: false, error: "User not found" };
      }
      return { success: true, money: userData[0].money };
    },
    {
      auth: true,
      detail: {
        summary: "Check user's money balance.",
        tags: ["users"],
      },
      params: z.object({
        id: z.string(),
      }),
      response: {
        200: z.object({
          success: z.boolean(),
          money: z.number().optional(),
          error: z.string().optional(),
        }),
      },
    }
  )
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
