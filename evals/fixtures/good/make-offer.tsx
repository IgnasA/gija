import { useState } from "react";
import { Button, Input, Modal, Stack, Text } from "@gija/ui";

export default function MakeOfferDialog() {
  const [open, setOpen] = useState(true);
  const [offer, setOffer] = useState("15");
  const tooLow = Number(offer) < 20;

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="Make an offer"
      footer={
        <Stack direction="row" gap={2} justify="end">
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button disabled={tooLow}>Send offer</Button>
        </Stack>
      }
    >
      <Stack gap={4}>
        <Text tone="secondary">Listed at €40.00. The seller can accept, decline or counter.</Text>
        <Input
          label="Your offer"
          type="number"
          inputMode="decimal"
          prefix="€"
          value={offer}
          onChange={(e) => setOffer(e.target.value)}
          error={tooLow ? "Offers must be at least €20" : undefined}
        />
      </Stack>
    </Modal>
  );
}
