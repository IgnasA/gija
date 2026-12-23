import { Disclosure, Link, Stack, Text } from "@gija/ui";

const questions = [
  ["When will I be charged?", "On the first day of each month, for the month ahead."],
  ["Can I change plans later?", "Yes. The new price applies from your next invoice."],
  ["How do I get an invoice?", "Every invoice is in Settings, under Billing."],
  ["Do you offer refunds?", "Yes, within 30 days of a payment."],
];

export default function Help() {
  return (
    <Stack gap={6}>
      <Text as="h1" variant="heading">Help</Text>
      <Stack gap={0}>
        {questions.map(([q, a]) => (
          <Disclosure key={q} summary={q}><Text>{a}</Text></Disclosure>
        ))}
      </Stack>
      <Text>Still stuck? <Link href="/contact">Contact us</Link> and we will help.</Text>
    </Stack>
  );
}
