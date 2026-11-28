import { useState } from "react";
import { Modal, Input, Button } from "@gija/ui";

export default function MakeOffer() {
  const [value, setValue] = useState("15");
  return (
    <Modal isOpen={true} onClose={() => {}}>
      <h3>Make an offer</h3>
      <p>Item price: €40</p>
      <input type="number" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Your offer" />
      <span style={{ color: "red", fontSize: 12 }}>Offers must be at least €20</span>
      <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
        <Button variant="primary">Send offer</Button>
        <Button variant="outline">Cancel</Button>
      </div>
    </Modal>
  );
}
