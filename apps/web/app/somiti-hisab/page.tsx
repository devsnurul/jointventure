import { Strips } from "@/components/flow";
import { guide, Limits, Page, Points, Section, type Question } from "@/components/guide";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table } from "@/components/ui/data";
import { guidePage } from "@/lib/site";

const ABOUT = guide("/somiti-hisab");
export const metadata = guidePage("/somiti-hisab");

const QUESTIONS: Question[] = [
  ["Is it free for a savings group?", "Yes. There is no paid version and no limit on time. The source code is public."],
  ["Can it handle loans, instalments or savings interest?", "No. It has no loan accounts, instalment plans, passbooks or interest. If your group gives loans, you need other software."],
  ["We are a registered cooperative. Is this enough?", "It keeps members, money and double-entry books, but it doesn't make the forms or registers that a cooperative office may ask for. Check with your office first."],
  ["Can members check their own record?", "Yes, if they have an account. A member who is linked to their record sees their own fees, and a shareholder gets a personal statement. Others can't see it unless their role allows it."],
];

const months = (paid: number) => Array.from({ length: 12 }, (_, i) => i < paid);

export default function SomitiHisab() {
  return (
    <Page
      {...ABOUT} title="Savings group accounts without the lost notebook" questions={QUESTIONS}
      lead="Every month the members pay, someone writes it down, and everyone hopes the notebook is right. Keep it where all of you can check it. First see if your kind of group fits, because not every kind does."
      top={
        <Card>
          <CardHeader><CardTitle><h2>Twelve months, Tk 1,000 a month</h2></CardTitle></CardHeader>
          <CardContent>
            <Strips rows={[["Rahim", 12], ["Karima", 12], ["Jamal", 12], ["Shirin", 6], ["Habib", 6]].map(([name, paid]) => ({ name: String(name), pieces: months(Number(paid)), total: `Tk ${paid},000` }))}>Example data. Five of the ten members in the example below. Each piece is one month that was paid.</Strips>
          </CardContent>
        </Card>
      }
    >
      <Section id="fits" title="Which kind of group are you?" intro="Savings groups work in many ways. Find yours before you type in a single name.">
        <Card>
          <CardContent>
            <Table
              text head={["Your group", "Does it fit?", "What to use"]}
              rows={[
                ["Welfare, market, alumni or flat owners: members pay a fee, and you spend it together", <Badge key="1" variant="success">Fits</Badge>, "Member register, fees, and money in and out"],
                ["Members save together to buy land, goods or a business, and share the profit", <Badge key="2" variant="success">Fits</Badge>, "Funds, units and profit sharing"],
                ["Savings and loans: instalments, interest, deposit schemes", <Badge key="3" variant="destructive">Doesn&apos;t fit</Badge>, "Software made for microfinance or cooperatives"],
                ["Lottery group: one member takes the pot each month", <Badge key="4" variant="destructive">Doesn&apos;t fit</Badge>, "There is no draw or turn list here"],
              ]}
            />
          </CardContent>
        </Card>
      </Section>

      <Section id="example" title="Ten members, one year, one fair split" intro="Ten people agree to put in Tk 1,000 a month to invest together. Eight pay all twelve months. Two pay for six.">
        <Card>
          <CardHeader>
            <CardTitle><h3>Who gets what from Tk 10,800 of profit</h3></CardTitle>
            <CardDescription>Example data. The fund made Tk 15,000 on goods it sold at the end of the year, and the members keep Tk 4,200 in it. Until then a unit stayed at Tk 100.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Table
              head={["Members", "Each paid", "Units each", "Profit each", "Profit together"]}
              rows={[["8 who paid 12 months", "Tk 12,000", "120", "Tk 1,200", "Tk 9,600"], ["2 who paid 6 months", "Tk 6,000", "60", "Tk 600", "Tk 1,200"]]}
              foot={["10 members", "Tk 1,08,000 in all", "1,080 in all", "", "Tk 10,800"]}
            />
            <p className="max-w-prose leading-relaxed">Nobody has to argue about whether half a year counts as half. It does, because the units say so.</p>
          </CardContent>
        </Card>
      </Section>

      <Section id="start-here" title="From a notebook or Excel to a shared record">
        <Points numbered items={[
          ["Choose what you are", "Association if members pay a fee. Investment group if you save to invest. You can turn on both."],
          ["Bring your members", "Import a list from an Excel or CSV file. The headings must be in English, and you see every line before it is saved."],
          ["Enter where you stand today", "Upload the opening balances from your notebook. A second person approves them."],
          ["Record each month", "One person enters who paid, another approves. Nobody can approve what they entered themselves."],
        ]} />
      </Section>

      <Section id="limits" title="Before you start">
        <Limits
          does={["Monthly fees, with who paid and who still owes", "Funds for investing together, with fair units", "Income, costs and a balance sheet", "A committee list, meetings and private documents"]}
          not={["Loans, instalments, passbooks or interest", "Holding money, or taking payments online", "Printing money receipts", "Legal registration, or forms for a cooperative office"]}
        />
      </Section>
    </Page>
  );
}
