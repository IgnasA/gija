import { Breadcrumbs, Select, Stack, Switch, Tabs, Text } from "@gija/ui";

const zones = ["Vilnius", "London", "Berlin", "Madrid", "New York", "Chicago", "Tokyo", "Sydney"].map((label) => ({ value: label.toLowerCase(), label }));

export default function WorkspaceSettings() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Breadcrumbs items={[{ label: "Workspaces", href: "/workspaces" }, { label: "Northwind", href: "/workspaces/northwind" }, { label: "Settings" }]} />
        <Text as="h1" variant="heading">Settings</Text>
      </Stack>
      <Tabs
        label="Settings sections"
        items={[
          {
            id: "general",
            label: "General",
            content: (
              <Stack gap={4}>
                <Switch label="Email notifications" defaultChecked />
                <Switch label="Weekly summary" />
                <Select label="Time zone" options={zones} defaultValue="vilnius" />
              </Stack>
            ),
          },
          { id: "members", label: "Members", content: <Text>4 people have access.</Text> },
          { id: "billing", label: "Billing", content: <Text>Next invoice on 1 March.</Text> },
        ]}
      />
    </Stack>
  );
}
