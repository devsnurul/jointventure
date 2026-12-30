import assert from "node:assert/strict";
import test from "node:test";
import { GUIDES } from "../lib/guides.ts";
import { MOBILE_APP } from "../lib/mobile-app.ts";
import { runInNewContext } from "node:vm";
import { VISIT_PAGES } from "../../../packages/contracts/src/visits.ts";
import { visitScript } from "../lib/visit.ts";
import { withLanguage } from "./finish-build.mjs";

test("every public page has its own title and description, short enough for a search result", () => {
  for (const { path, title, description } of GUIDES) {
    assert.ok(title.length <= 60, `${path}: title has ${title.length} characters`);
    assert.ok(description.length <= 155, `${path}: description has ${description.length} characters`);
  }
  for (const key of ["path", "title", "description"]) assert.equal(new Set(GUIDES.map((g) => g[key])).size, GUIDES.length);
});

test("two pages that translate each other both say so", () => {
  for (const { path, lang, twin } of GUIDES) {
    assert.equal(path.startsWith("/bn/"), lang === "bn");
    if (!twin) continue;
    const other = GUIDES.find((g) => g.path === twin);
    assert.equal(other?.twin, path);
    assert.notEqual(other?.lang, lang);
  }
});

test("a page under /bn says it is in Bangla, and no other page does", () => {
  const html = '<!DOCTYPE html><html lang="en" class="a"><p lang="en">';
  assert.equal(withLanguage(html, "bn/somiti-hisab.html"), '<!DOCTYPE html><html lang="bn" class="a"><p lang="en">');
  assert.equal(withLanguage(html, "index.html"), html);
});

test("the Android app is offered only together with what someone needs to check it", () => {
  if (MOBILE_APP.available) {
    assert.match(MOBILE_APP.version, /^\d+\.\d+/);
    assert.match(MOBILE_APP.size, /^\d/);
    assert.match(MOBILE_APP.sha256, /^[0-9a-f]{64}$/i);
  }
});

const VISIT = visitScript(VISIT_PAGES);
/** What the visit script sends for one page view, or undefined. */
const counted = (address, { referrer = "", type = "navigate", webdriver = false } = {}) => {
  const { pathname, hostname, search } = new URL(address);
  let sent;
  runInNewContext(VISIT, {
    URL, URLSearchParams, location: { pathname, hostname, search }, document: { referrer }, navigator: { webdriver }, performance: { getEntriesByType: () => [{ type }] },
    fetch: (path, { body }) => { sent = [path, JSON.parse(body)]; return Promise.resolve(); },
  });
  return sent?.[1];
};

test("a visit is counted once, only on public pages, with the host it came from and no more", () => {
  for (const { path } of GUIDES) assert.ok(VISIT_PAGES.includes(path), `${path} is not in VISIT_PAGES`);
  const site = "https://a.example";
  assert.deepEqual(counted(`${site}/`), { page: "/", from: "" });
  assert.deepEqual(counted(`${site}/bn/somiti-hisab`, { referrer: "https://www.google.com/search?q=private" }), { page: "/bn/somiti-hisab", from: "www.google.com" });
  assert.deepEqual(counted(`${site}/?utm_source=whatsapp`), { page: "/", from: "whatsapp" });
  assert.deepEqual(counted(`${site}/register`, { referrer: `${site}/` }), { page: "/register", from: "a.example" });
  assert.equal(counted(`${site}/install`, { referrer: `${site}/` }), undefined);
  assert.equal(counted(`${site}/organizations/0a1b`), undefined);
  assert.equal(counted(`${site}/`, { type: "reload" }), undefined);
  assert.equal(counted(`${site}/`, { webdriver: true }), undefined);
  // React would escape these, and then the script would not run.
  assert.doesNotMatch(VISIT, /["'<>&]/);
});
