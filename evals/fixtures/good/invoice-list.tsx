import { Alert, Badge, Button, Stack, Table, Text } from "@gija/ui";

const eur = (n: number) => new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(n);
const tones = { Paid: "success", Due: "neutral", Overdue: "critical" } as const;
const invoices: { id: string; date: string; status: keyof typeof tones; amount: number }[] = [
  { id: "INV-105", date: "1 Dec 2026", status: "Due", amount: 240 },
  { id: "INV-104", date: "1 Nov 2026", status: "Overdue", amount: 240 },
  { id: "INV-103", date: "1 Oct 2026", status: "Paid", amount: 240 },
  { id: "INV-102", date: "1 Sep 2026", status: "Paid", amount: 180 },
  { id: "INV-101", date: "1 Aug 2026", status: "Paid", amount: 180 },
];

export default function Invoices() {
  return (
    <Stack gap={6}>
      <Text as="h1" variant="heading">Invoices</Text>
      <Alert tone="warning" title="INV-104 is overdue" action={<Button size="sm">Pay now</Button>}>
        Access will be paused in 7 days.
      </Alert>
      <Table
        caption="Invoices"
        hideCaption
        columns={[{ key: "id", header: "Number" }, { key: "date", header: "Issued" }, { key: "status", header: "Status" }, { key: "amount", header: "Amount", align: "end" }]}
        rows={invoices.map((i) => ({ ...i, status: <Badge tone={tones[i.status]}>{i.status}</Badge>, amount: eur(i.amount) }))}
      />
    </Stack>
  );
}
