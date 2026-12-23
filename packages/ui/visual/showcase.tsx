import { Alert, Avatar, Badge, Breadcrumbs, Button, Card, Grid, Progress, RadioGroup, Select, Stack, Switch, Table, Tabs, Text } from "@gija/ui";

/** A workspace settings screen: how the general-purpose components look together. */
export function Showcase() {
  return (
    <Stack gap={6}>
      <Stack gap={3}>
        <Breadcrumbs items={[{ label: "Workspaces", href: "#w" }, { label: "Northwind", href: "#n" }, { label: "Settings" }]} />
        <Stack direction="row" justify="between" align="center" gap={3}>
          <Text as="h1" variant="heading">Settings</Text>
          <Button>Save changes</Button>
        </Stack>
      </Stack>
      <Grid columns={2} gap={6}>
        <Card padding={6}>
          <Tabs
            label="Workspace"
            items={[
              {
                id: "members",
                label: "Members",
                content: (
                  <Table
                    caption="Members"
                    hideCaption
                    columns={[{ key: "name", header: "Name" }, { key: "role", header: "Role" }, { key: "seats", header: "Projects", align: "end" }]}
                    rows={[
                      { id: "1", name: <Person name="Ona Petraitė" />, role: <Badge tone="brand">Owner</Badge>, seats: 12 },
                      { id: "2", name: <Person name="Sam Reed" />, role: <Badge>Editor</Badge>, seats: 7 },
                      { id: "3", name: <Person name="Mia Lund" />, role: <Badge>Viewer</Badge>, seats: 3 },
                    ]}
                  />
                ),
              },
              { id: "billing", label: "Billing", content: <Text>Next invoice on 1 March.</Text> },
              { id: "activity", label: "Activity", content: <Text>No activity yet.</Text> },
            ]}
          />
        </Card>
        <Card padding={6}>
          <Stack gap={4}>
            <Switch label="Email notifications" hint="Mentions and replies" defaultChecked />
            <Select label="Time zone" defaultValue="vno" options={[{ value: "vno", label: "Vilnius (GMT+2)" }, { value: "lon", label: "London (GMT)" }]} />
            <RadioGroup label="Who can join?" defaultValue="invite" options={[{ value: "invite", label: "Invited people only" }, { value: "domain", label: "Anyone at northwind.test" }]} />
          </Stack>
        </Card>
      </Grid>
      <Grid columns={2} gap={6}>
        <Alert tone="success" title="Domain verified">People can now sign in with work email.</Alert>
        <Progress label="Importing projects" value={18} max={24} valueLabel="18 of 24" />
      </Grid>
    </Stack>
  );
}

function Person({ name }: { name: string }) {
  return (
    <Stack direction="row" gap={2} align="center">
      <Avatar name={name} size="sm" decorative />
      <Text as="span">{name}</Text>
    </Stack>
  );
}
