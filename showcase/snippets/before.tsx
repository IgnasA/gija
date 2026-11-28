import { Stack, Text } from "@gija/ui";

export default function SellerHeader() {
  return (
    <Stack direction="horizontal" gap="16px" padding={5}>
      <Text variant="heading">Anna's wardrobe</Text>
      <button style={{ background: "#C9572E" }}>Follow</button>
      <span className="text-sm text-gray-500">34 items</span>
    </Stack>
  );
}
