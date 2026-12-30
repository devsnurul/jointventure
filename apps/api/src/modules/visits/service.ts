/** The first that fits wins. A fixed list, so nobody can fill the table with names, and no address of a page is ever stored. */
const SOURCES: [name: string, from: RegExp][] = [
  ["direct", /^$/],
  ["ai", /(^|\.)(chatgpt|openai|claude|perplexity|gemini|copilot)(\.|$)/],
  ["google", /(^|\.)google(\.|$)/],
  ["bing", /(^|\.)bing(\.|$)/],
  ["search", /(^|\.)(duckduckgo|yahoo|yandex|ecosia|brave)(\.|$)/],
  ["facebook", /(^|\.)(facebook|fb|messenger)(\.|$)/],
  ["instagram", /(^|\.)instagram(\.|$)/],
  ["whatsapp", /(^|\.)(whatsapp|wa)(\.|$)/],
  ["linkedin", /(^|\.)(linkedin|lnkd)(\.|$)/],
  ["youtube", /(^|\.)(youtube|youtu)(\.|$)/],
  ["x", /^(x|twitter|t\.co|(.+\.)?(x|twitter)\.com)$/],
  ["reddit", /(^|\.)reddit(\.|$)/],
  ["github", /(^|\.)github(\.|$)/],
  ["producthunt", /(^|\.)producthunt(\.|$)/],
  ["hackernews", /^(hackernews|news\.ycombinator\.com)$/],
];
export const sourceOf = (from: string, ownHost: string) => {
  const name = from.trim().toLowerCase();
  // Google sends people back here when they stop signing in. That is not a visit from its search.
  return name === ownHost || name === "accounts.google.com" ? "site" : (SOURCES.find(([, pattern]) => pattern.test(name))?.[0] ?? "other");
};

/** shortcut: each page and source stops at this many a day, so a rush of visits can't use up the free plan's 100,000 daily writes. Raise it on the paid plan. */
export const MOST_A_DAY = 5000;

export const countVisit = (db: D1Database, page: string, source: string) =>
  db
    .prepare("INSERT INTO visits (day, page, source, count) VALUES (?, ?, ?, 1) ON CONFLICT DO UPDATE SET count = count + 1 WHERE count < ?")
    .bind(new Date().toISOString().slice(0, 10), page, source, MOST_A_DAY)
    .run();
