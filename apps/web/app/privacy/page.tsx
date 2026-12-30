import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/guide";
import { HAS_PRIVACY, PRIVACY } from "@/lib/privacy";
import { privatePage, publicPage, SITE_NAME, SITE_URL } from "@/lib/site";

const TITLE = "Privacy policy";
export const metadata = HAS_PRIVACY ? publicPage(TITLE, "/privacy", `What ${SITE_NAME} keeps about you, who can see it, how long it stays and how to have it corrected or deleted.`) : privatePage(TITLE);

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
    {children}
  </section>
);
const List = ({ items }: { items: readonly (readonly [name: string, text: string])[] }) => (
  <ul className="list-disc space-y-2 pl-5">{items.map(([name, text]) => <li key={name}><strong>{name}</strong> {text}</li>)}</ul>
);

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto min-h-[60dvh] max-w-3xl space-y-10 px-4 py-12 leading-relaxed sm:px-8 sm:py-20">
        <h1 className="text-4xl leading-tight font-semibold tracking-tight sm:text-5xl">{TITLE}</h1>
        {HAS_PRIVACY ? <Policy /> : <p className="text-muted-foreground text-lg">The policy is not published yet. Until it is, only people we have invited can sign in.</p>}
      </main>
      <SiteFooter />
    </>
  );
}

const Policy = () => (
  <>
    <p>{SITE_NAME} ({SITE_URL}) keeps shared records for investment groups, sports clubs and associations. It is run by {PRIVACY.owner}, {PRIVACY.address}. Questions: <a className="text-primary font-medium underline underline-offset-4" href={`mailto:${PRIVACY.email}`}>{PRIVACY.email}</a>.</p>
    <Part title="Who decides about your data">
      <p>Your organization decides what it records about you, such as fees or shares, and who in it may see that. Ask your organization first if something is wrong. We run the site and store the records for it.</p>
    </Part>
    <Part title="What we keep">
      <List items={[
        ["Your account:", "your name and email address from Google, and whether you use two-factor authentication. We never see your Google password."],
        ["Your mobile number, if you add it:", "used only to send you SMS from your organizations. You can remove it at any time."],
        ["Messages through other companies:", "if your organization connects its own email or SMS service, your name, address or number and the notice go to that company. Your organization chooses the company. A club can also send announcements and event changes to people in its member register who have no account. To stop these, ask the club."],
        ["Sign-ins:", "the time, your IP address and the browser you used."],
        ["Your organization's records:", "members, fees, payments, shares, investments, documents, events and attendance."],
        ["Personal details an organization adds:", "phone number, email, date of birth, a contact person and, for shareholders, an identity number and documents."],
        ["A log of actions:", "who changed what, and when."],
        ["Visits to our public pages:", "daily totals of how often each page was opened and what kind of site the visit came from, such as a search engine. The totals hold no name, IP address or device, and we don't follow anyone from page to page."],
      ]} />
      <p>We don&apos;t show advertising, sell data, or use tracking cookies. The site uses cookies only to sign you in. Your browser also remembers choices such as light or dark mode.</p>
    </Part>
    <Part title="Children">
      <p>A club can add children to its member register. The club must have a parent&apos;s or guardian&apos;s permission first. A child&apos;s date of birth, phone number and contact person are shown only to the people who keep the register, and to an account linked to that child&apos;s record.</p>
    </Part>
    <Part title="Who else handles the data">
      <List items={[
        ["Cloudflare", "stores the database and files, and runs the site. Its servers are outside Bangladesh."],
        ["Google", "confirms who you are when you sign in."],
        ["AI tools and other apps", "see data only if a member connects them, and only what that member may see. They can't open a club's member register, fees or events."],
      ]} />
      <p>People who run the platform can see names, email addresses and how much an organization uses the site. The site does not show them an organization&apos;s money records or documents. A few of them can reach the database for repairs.</p>
    </Part>
    <Part title="How long we keep it">
      <List items={[
        ["Sign-in attempts:", "90 days."],
        ["Notifications:", "180 days."],
        ["Money records, approvals and the log of actions:", "kept, because an organization's accounts must stay complete."],
        ["Backups:", "up to one year."],
      ]} />
    </Part>
    <Part title="Your choices">
      <p>You can ask your organization or us to see, correct or delete your data. Records that the accounts need can&apos;t be deleted, but we will tell you what stays and why. We answer within 30 days.</p>
    </Part>
    <Part title="Safety">
      <p>Connections are encrypted, files are private, and a second person confirms money records. No system is perfectly safe. If your data is exposed, we will tell the organizations concerned as soon as we can.</p>
    </Part>
    <Part title="Gifts">
      <p>&quot;Buy me a coffee&quot; gifts go directly through bKash or Nagad. The site does not record them.</p>
    </Part>
    <Part title="Changes">
      <p>We will announce important changes on the site before they apply. Last updated: {PRIVACY.updated}.</p>
    </Part>
  </>
);
