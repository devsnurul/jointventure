import { z } from "zod";

/** The public pages whose visits are counted. A page that is not in this list is never reported. */
export const VISIT_PAGES = [
  "/", "/install", "/investment-club-software", "/profit-sharing", "/sports-club-management", "/club-accounts", "/somiti-hisab", "/bn/somiti-hisab", "/bn/profit-sharing",
  "/register", "/login", "/support", "/privacy",
] as const;
/** `from` is the name in a link's utm_source, or the host of the page before. Empty when neither is known. */
export const visitSchema = z.object({ page: z.enum(VISIT_PAGES), from: z.string().max(100) });
