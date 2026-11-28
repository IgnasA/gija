import { Button, Stack, Text } from "@gija/ui";

export default function SellerHeader() {
  return (
    <Stack direction="row" gap={4} padding={6}
      align="center" justify="between">
      <Stack gap={1}>
        <Text as="h1" variant="heading">Anna's wardrobe</Text>
        <Text variant="caption" tone="secondary">34 items</Text>
      </Stack>
      <Button>Follow</Button>
    </Stack>
  );
}
