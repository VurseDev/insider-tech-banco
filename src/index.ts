import { Elysia } from "elysia";
import { z } from "zod";
import { openapi } from "@elysiajs/openapi";
import { betterAuth } from "better-auth";
import { auth } from "./auth";
import { openAPI } from "better-auth/plugins";
import { betterAuthPlugin, OpenAPI } from "./http/plugins/better-auth";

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
        id: z.uuid(),
      }),
      response: {
        200: z.object({
          id: z.uuid(),
        }),
      },
    },
  )
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
