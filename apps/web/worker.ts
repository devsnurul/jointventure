type Fetcher = { fetch(request: Request): Promise<Response> };
type Files = { get(name: string): Promise<{ body: ReadableStream; size: number; httpEtag: string } | null> };

/** Each version has its own name, so nobody gets an older file from a cache. The name without a number was the first one. */
const APK = /^\/download\/(joint-venture(?:-\d+\.\d+\.\d+)?\.apk)$/;

/** Runs only for the paths in "run_worker_first" in wrangler.jsonc, and when no file has the address. Every other file is served without it. */
const worker = {
  async fetch(request: Request, env: { API: Fetcher; ASSETS: Fetcher; DOWNLOADS?: Files }): Promise<Response> {
    const url = new URL(request.url);
    // Sessions and the app must never travel unencrypted. 308 keeps the method. Pages served without this Worker use lib/to-https.ts.
    if (url.protocol === "http:" && !/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) {
      url.protocol = "https:";
      return new Response(null, { status: 308, headers: { Location: url.href } });
    }
    // The API shares this hostname, so session cookies are first-party and no CORS is needed. AI apps look for the second kind at the root of the site.
    if (/^\/(api\/|\.well-known\/oauth-)/.test(url.pathname)) return env.API.fetch(request);
    // Too large for the site's own files. Only the app's own names are ever read from the storage.
    const name = request.method === "GET" || request.method === "HEAD" ? APK.exec(url.pathname)?.[1] : undefined;
    const apk = name ? await env.DOWNLOADS?.get(name) : null;
    if (apk) {
      const headers = {
        "Content-Type": "application/vnd.android.package-archive", "Content-Disposition": `attachment; filename="${name}"`,
        "Content-Length": String(apk.size), "ETag": apk.httpEtag, "Cache-Control": "no-cache", "X-Content-Type-Options": "nosniff",
      };
      if (request.method === "GET") return new Response(apk.body, { headers });
      await apk.body.cancel();
      return new Response(null, { headers });
    }
    // Without "%24" the file server answers with a redirect first.
    url.pathname = pageFile(url.pathname).replaceAll("$", "%24");
    const file = await env.ASSETS.fetch(new Request(url, request));
    if (file.status !== 404) return file;
    // As the file /404, because public/_headers would let a browser keep "not found" for a script for a year. During a release that script can be there a moment later.
    const page = await env.ASSETS.fetch(new Request(new URL("/404", url)));
    return new Response(page.body, { status: 404, headers: page.headers });
  },
};
export default worker;

// Names that start with "__next" are files that Next.js loads when someone follows a link.
const DETAILS = /^\/(events|funds|members|people|shareholders|teams)\/(?!__next)[^/.]+/;
/** The one built page that serves every organization, and every item with its own page in it. */
export function pageFile(path: string): string {
  const [, id = "", rest = ""] = /^\/organizations\/(?!__next)([^/.]+)(.*)$/.exec(path) ?? [];
  return id ? `/organizations/_${rest.replace(DETAILS, "/$1/_")}` : path;
}
