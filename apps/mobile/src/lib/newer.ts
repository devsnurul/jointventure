import { FEATURES, meSchema, myOrganizationSchema, notificationListSchema, notificationSchema, organizationDetailsSchema, ruleSchema, type Rule } from "@cop/contracts";
import { z } from "zod";

/**
 * An installed app is often older than the API. These answers are needed to open anything at all, so a value that
 * this version does not know is left out instead of failing. Everything else still asks for an update.
 */
const known = <T>(values: readonly T[]) => z.array(z.unknown()).transform((all) => all.filter((v): v is T => (values as readonly unknown[]).includes(v)));

export const appMeSchema = meSchema.extend({ signInMethods: known(meSchema.shape.signInMethods.element.options) });
const kind = myOrganizationSchema.shape.kind.catch("other");
export const appMyOrganizationsSchema = z.array(myOrganizationSchema.extend({ kind }));
export const appOrganizationSchema = organizationDetailsSchema.extend({ kind, features: known(FEATURES) });
/** A rule with an unknown condition is left out too: ignoring only the condition would show more than the person may see. */
export const appRulesSchema = z.array(z.unknown()).transform((all): Rule[] => all.flatMap((r) => ruleSchema.safeParse(r).data ?? []));
export const appNotificationsSchema = notificationListSchema.extend({ items: z.array(notificationSchema.extend({ kind: notificationSchema.shape.kind.catch("announcement") })) });

/** What the website publishes about the app file it offers. */
export const publishedAppSchema = z.object({ version: z.string().regex(/^\d+(\.\d+)*$/) });
export function isNewer(published: string, installed: string): boolean {
  const [a, b] = [published.split(".").map(Number), installed.split(".").map(Number)];
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const difference = (a[i] ?? 0) - (b[i] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}
