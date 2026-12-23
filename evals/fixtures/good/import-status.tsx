import { Alert, Avatar, Progress, Stack, Text } from "@gija/ui";

export default function ImportStatus() {
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <Text as="h1" variant="heading">Importing projects</Text>
        <Stack direction="row" gap={2} align="center">
          <Avatar name="Mia Lund" size="sm" decorative />
          <Text tone="secondary">Started by Mia Lund</Text>
        </Stack>
      </Stack>
      <Progress label="Projects imported" value={18} max={24} valueLabel="18 of 24" />
      <Alert tone="warning" title="2 files were skipped">They are over the 50 MB limit. Everything else is still importing.</Alert>
    </Stack>
  );
}
