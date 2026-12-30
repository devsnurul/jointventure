/** The public pages for one kind of group or one question. The site map, the footer, the build and the tests read this list. */
export const GUIDES = [
  { path: "/investment-club-software", name: "Investment clubs", title: "Free investment club software for Bangladesh", description: "Invest with friends and always know who owns what. Units at today's value, part payments, and profit split to the last poisha. Free and open source." },
  { path: "/profit-sharing", name: "Splitting profit", title: "How to split profit between business partners", description: "Partners who paid different amounts, joined late or do the work: how to share profit fairly, step by step, with the formula and examples in taka." },
  { path: "/sports-club-management", name: "Sports clubs", title: "Free sports club management software and app", description: "For cricket, football and other clubs: members, monthly fees, teams, matches and practice attendance in one place. Players need no account." },
  { path: "/club-accounts", name: "Club accounts and fees", title: "Club accounts and membership fee tracker, free", description: "See who paid the club fee, who still owes and where the money went. Free for clubs, alumni groups and associations, with books ready to hand over." },
  { path: "/somiti-hisab", name: "Savings groups", title: "Free savings group software: what fits, what doesn't", description: "Keep a savings group's members, monthly fees, funds and spending in one free record. Not for loans, instalments or savings interest. See if yours fits." },
] as const satisfies { path: string; name: string; title: string; description: string }[];
export type Guide = (typeof GUIDES)[number];
