import { createRoute, OpenAPIHono } from "@hono/zod-openapi";
import { healthResponseSchema } from "@cop/contracts";
import type { AppEnv } from "./app";
import { errorFields, log } from "./platform/log";

async function check(name: string, probe: () => Promise<unknown>): Promise<"ok" | "failed"> {
  try {
    await probe();
    return "ok";
  } catch (error) {
    log("error", "health.failed", { check: name, ...errorFields(error) });
    return "failed";
  }
}

const DAY_AND_A_BIT = 26 * 60 * 60 * 1000;
/** The books are checked every night. The public answer says only that a person must look, and the platform page says why. */
async function dailyCheck(db: D1Database) {
  const last = await db.prepare("SELECT checked_at, problems_json FROM integrity_checks ORDER BY checked_at DESC LIMIT 1").first<{ checked_at: number; problems_json: string }>();
  if (!last || last.checked_at < Date.now() - DAY_AND_A_BIT) throw new Error("The daily check did not run");
  if (last.problems_json !== "[]") throw new Error("The daily check found problems");
}

const body = { content: { "application/json": { schema: healthResponseSchema } } };

const route = createRoute({
  method: "get",
  path: "/health",
  summary: "Service status",
  responses: {
    200: { description: "All checks passed", ...body },
    503: { description: "At least one check failed", ...body },
  },
});

export const health = new OpenAPIHono<AppEnv>().openapi(route, async (c) => {
  const [database, storage, daily] = await Promise.all([
    // Reads a real table, so a missing migration also counts as a failure.
    check("database", () => c.env.DB.prepare("SELECT 1 FROM outbox LIMIT 1").run()),
    check("storage", () => c.env.DOCUMENTS.head("health")),
    check("daily", () => dailyCheck(c.env.DB)),
  ]);
  const status = database === "ok" && storage === "ok" ? "ok" : "failed";
  return c.json(
    { data: { status, checks: { database, storage }, dailyCheck: daily }, meta: { requestId: c.get("requestId") } },
    status === "ok" ? 200 : 503,
  );
});
