import { MOBILE_APP } from "@/lib/mobile-app";

export const dynamic = "force-static";
/** The installed app reads this to say that a newer file is ready. */
export const GET = () => Response.json({ version: MOBILE_APP.version });
