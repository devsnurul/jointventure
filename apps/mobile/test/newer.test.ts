import { describe, expect, it } from "vitest";
import { waitsForMe } from "../src/lib/access";
import { appMeSchema, appMyOrganizationsSchema, appNotificationsSchema, appOrganizationSchema, appRulesSchema, isNewer } from "../src/lib/newer";

describe("an app older than the API", () => {
  const rule = { permission: "fund.read", effect: "allow", scopeType: "organization", scopeId: null, conditions: {}, expiresAt: null };
  it("leaves out rules it does not understand, and never widens one", () => {
    expect(appRulesSchema.parse([rule, { ...rule, permission: "moon.read" }, { ...rule, conditions: { onlyOnMondays: true } }])).toEqual([rule]);
  });
  it("still opens the account, the organization and the notifications", () => {
    const me = { id: "u", name: "A", email: "a@example.com", mfaEnabled: false, platformAdmin: false, pendingEmail: null, recoveryCodesLeft: 0, signInMethods: ["google", "passkey"] };
    expect(appMeSchema.parse(me).signInMethods).toEqual(["google"]);
    expect(appOrganizationSchema.shape.features.parse(["people", "teleport"])).toEqual(["people"]);
    expect(appMyOrganizationsSchema.parse([{ id: "o", name: "A", slug: "a", status: "active", kind: "bank" }])[0]?.kind).toBe("other");
    const item = { id: "n", kind: "birthday", organizationName: "Club", title: "Hello", path: "/", read: false, at: "2026-12-26T00:00:00.000Z" };
    expect(appNotificationsSchema.parse({ unread: 1, account: [], items: [item] }).items[0]).toMatchObject({ kind: "announcement", title: "Hello" });
  });
  it("knows when the website has a newer file", () => {
    expect([isNewer("1.0.1", "1.0.0"), isNewer("1.10.0", "1.9.9"), isNewer("2.0", "1.9.9")]).toEqual([true, true, true]);
    expect([isNewer("1.0.0", "1.0.1"), isNewer("1.0.1", "1.0.1"), isNewer("1.0", "1.0.0")]).toEqual([false, false, false]);
  });
});

it("a request waits for someone only while they can still decide it", () => {
  const request = { createdBy: "other" };
  expect(waitsForMe(request, "me")).toBe(true);
  expect([waitsForMe({ createdBy: "me" }, "me"), waitsForMe({ ...request, decidedByMe: true }, "me"), waitsForMe(request, undefined)]).toEqual([false, false, false]);
});
