/**
 * Who runs the site, as the privacy policy names them. While one of these is empty, /privacy says it is not published, and nothing links to it.
 * Fill in all four after the owner has read the policy, better still with a lawyer. Then Google can open sign-in to everyone (DEPLOYMENT.md, section 7).
 */
export const PRIVACY = { owner: "JointVenture", address: "Banasree, Dhaka", email: "nurulislamrimon@gmail.com", /** Such as "2 January 2027". */ updated: "30 December 2026" };
export const HAS_PRIVACY = Object.values(PRIVACY).every((value) => value !== "");
