import { Button, Card, Stack, Text } from "@gija/ui";

const eur = (n: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n);
const lines = [
  { label: "Levi's 501 jeans", amount: 28 },
  { label: "Buyer protection fee", amount: 2.1 },
  { label: "Shipping", amount: 3.49 },
];
const total = lines.reduce((sum, l) => sum + l.amount, 0);

export default function OrderSummary() {
  return (
    <Card padding={6}>
      <Stack gap={4}>
        <Text as="h2" variant="title">Order summary</Text>
        <Stack gap={2}>
          {lines.map((l) => (
            <Stack key={l.label} direction="row" justify="between">
              <Text>{l.label}</Text>
              <Text>{eur(l.amount)}</Text>
            </Stack>
          ))}
        </Stack>
        <Stack direction="row" justify="between" align="baseline">
          <Text variant="body-lg" weight="bold">Total</Text>
          <Text variant="body-lg" weight="bold">{eur(total)}</Text>
        </Stack>
        <Button size="lg" fullWidth>Pay now</Button>
      </Stack>
    </Card>
  );
}
