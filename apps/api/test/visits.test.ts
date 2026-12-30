import { env } from "cloudflare:workers";
import { beforeEach, describe, expect, it } from "vitest";
import { MOST_A_DAY, sourceOf } from "../src/modules/visits/service";
import { all, Client, signedIn } from "./client";

const visit = (page: string, from: string) => new Client().call("POST", "/visits", { page, from });
const own = new URL(env.APP_URL).hostname;
beforeEach(() => env.DB.prepare("DELETE FROM visits").run());

describe("visits", () => {
  it("names the kind of place, and never keeps an unknown address", () => {
    const cases = {
      "": "direct", "www.google.com.bd": "google", "gemini.google.com": "ai", "chatgpt.com": "ai", "l.facebook.com": "facebook", facebook: "facebook", WhatsApp: "whatsapp", "t.co": "x", "x.com": "x",
      "netflix.com": "other", "old.reddit.com": "reddit", "news.ycombinator.com": "hackernews", "notgoogle.example": "other", "duckduckgo.com": "search", "accounts.google.com": "site", [own]: "site",
    };
    for (const [from, name] of Object.entries(cases)) expect([from, sourceOf(from, own)]).toEqual([from, name]);
  });

  it("adds up visits by day, page and source, without anything about the person", async () => {
    for (const from of ["www.google.com", "google.com.bd", "secret.example"]) expect((await visit("/bn/somiti-hisab", from)).status).toBe(200);
    const day = new Date().toISOString().slice(0, 10);
    expect(await all("SELECT * FROM visits ORDER BY source")).toEqual([
      { day, page: "/bn/somiti-hisab", source: "google", count: 2 }, { day, page: "/bn/somiti-hisab", source: "other", count: 1 },
    ]);
  });

  it("refuses private pages and calls from other sites", async () => {
    expect((await visit("/organizations/0a1b", "")).status).toBe(400);
    expect((await new Client().call("POST", "/visits", { page: "/", from: "" }, { origin: "https://evil.example" })).status).toBe(403);
    expect(await all("SELECT * FROM visits")).toEqual([]);
  });

  it("stops at the daily limit", async () => {
    await visit("/", "");
    await env.DB.prepare("UPDATE visits SET count = ?").bind(MOST_A_DAY).run();
    expect((await visit("/", "")).status).toBe(200);
    expect(await all("SELECT count FROM visits")).toEqual([{ count: MOST_A_DAY }]);
  });

  it("shows administrators the totals, and counts steps inside the site only for the sign-up page", async () => {
    await visit("/", "facebook");
    await visit("/register", own);
    const { client, email } = await signedIn();
    await env.DB.prepare("INSERT INTO platform_admins (user_id, created_at) SELECT id, 1 FROM users WHERE email = ?").bind(email).run();
    const { data } = await client.get("/platform/overview");
    expect(data).toMatchObject({ visitSources: [{ name: "facebook", count: 1 }], visitPages: [{ name: "/", count: 1 }], registerOpened: 1 });
    expect((data.visits as unknown as { count: number }[]).at(-1)?.count).toBe(1);
  });
});
