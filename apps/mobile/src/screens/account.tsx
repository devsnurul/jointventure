import { useState } from "react";
import { APP_VERSION, SOURCE_URL } from "../env";
import { useMe, useSession } from "../lib/session";
import { useGo } from "../navigation";
import { Badge, Button, Card, Choices, Initial, List, Loaded, Row, Screen, Section, Sheet, Txt, WebRow } from "../ui/kit";
import { useTheme } from "../ui/theme";

export function Account() {
  const me = useMe();
  const go = useGo();
  const { signOut } = useSession();
  const { choice, choose } = useTheme();
  const [asking, setAsking] = useState(false);
  return (
    <Screen>
      <Loaded query={me} rows={1}>
        {(m) => <Card><Row flush left={<Initial name={m.name} size={56} round />} title={<Txt size="xl" weight={600} accessibilityRole="header">{m.name}</Txt>} about={m.email} /></Card>}
      </Loaded>
      <Section title="Light or dark">
        <Choices label="Light or dark" value={choice} onChange={choose} options={[{ value: "system", label: "Same as my phone" }, { value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
      </Section>
      <Section title="Settings">
        <List>
          <Row title="Notifications by email and SMS" onPress={() => go.navigate("NotificationChoices")} />
          <WebRow title="Security and devices" about="Two-factor authentication, and where you are signed in" path="/security" />
          {me.data && <Row title="Two-factor authentication" right={<Badge label={me.data.mfaEnabled ? "On" : "Off"} tone={me.data.mfaEnabled ? "success" : "neutral"} />} />}
        </List>
      </Section>
      <Section title="About">
        <List>
          <WebRow title="Help" about="How the app works, and common questions" path="/install#questions" />
          <WebRow title="Report a problem" about="Public, on GitHub. Leave out names and amounts." path={`${SOURCE_URL}/issues`} />
          <WebRow title="Source code" about="Free software, AGPL-3.0" path={SOURCE_URL} />
          <WebRow title="Licences of the parts we use" path="/app-licences.txt" />
          <Row title="Version" right={<Txt color="muted">{APP_VERSION}</Txt>} />
        </List>
      </Section>
      <Button label="Sign out" kind="outline" onPress={() => setAsking(true)} />
      {asking && (
        <Sheet title="Sign out?" about="Everything the app loaded is removed from this phone. Your records stay safe on the website." onClose={() => setAsking(false)}>
          <Button label="Sign out" kind="danger" onPress={() => void signOut()} />
          <Button label="Stay signed in" kind="quiet" onPress={() => setAsking(false)} />
        </Sheet>
      )}
    </Screen>
  );
}
