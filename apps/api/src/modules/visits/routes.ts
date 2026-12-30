import { doneSchema, visitSchema } from "@cop/contracts";
import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import type { AppEnv } from "../../app";
import { limitAddress } from "../../platform/limits";
import { jsonBody, responds } from "../../platform/openapi";
import { defaultHook } from "../../platform/validation";
import { countVisit, sourceOf } from "./service";

const add = createRoute({ method: "post", path: "/visits", summary: "Count a visit to a public page", request: jsonBody(visitSchema), responses: responds(doneSchema) });

export const visits = new OpenAPIHono<AppEnv>({ defaultHook }).openapi(add, async (c) => {
  await limitAddress(c, "visit:");
  const { page, from } = c.req.valid("json");
  await countVisit(c.env.DB, page, sourceOf(from, new URL(c.env.APP_URL).hostname));
  return c.json({ data: { done: true as const }, meta: { requestId: c.get("requestId") } }, 200);
});
