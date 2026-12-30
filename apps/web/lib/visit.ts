/**
 * Counts a visit to a public page that started somewhere else, and every time the page to create an account is opened. It sends the page and
 * the host of the page before (or the utm_source of the link), sets no cookie and stores nothing. A reload or "back" is not a new visit.
 * Like the other scripts in every page, it uses no quotes, "<", ">" or "&".
 */
export const visitScript = (pages: readonly string[]) => `{
  const page = location.pathname, before = document.referrer;
  const from = new URLSearchParams(location.search).get(\`utm_source\`) || (before ? new URL(before).hostname : \`\`);
  const again = performance.getEntriesByType(\`navigation\`)[0]?.type !== \`navigate\`;
  const skip = again || navigator.webdriver || ![${pages.map((page) => `\`${page}\``).join()}].includes(page);
  if (!skip) if (from !== location.hostname || page === \`/register\`) fetch(\`/api/v1/visits\`, {
    method: \`POST\`, keepalive: true, headers: { [\`content-type\`]: \`application/json\` }, body: JSON.stringify({ page, from: from.slice(0, 100) }),
  }).catch(function () {});
}`;
