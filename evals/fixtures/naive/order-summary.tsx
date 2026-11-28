import { Card, Button } from "@gija/ui";

export default function OrderSummary() {
  const rows = [["Levi's 501 jeans", 28], ["Buyer protection fee", 2.1], ["Shipping", 3.49]] as const;
  const total = rows.reduce((s, [, v]) => s + v, 0);
  return (
    <Card className="p-4 rounded-lg">
      <h2>Order summary</h2>
      {rows.map(([label, value]) => (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "4px 0" }}>
          <span>{label}</span>
          <span>€{value.toFixed(2)}</span>
        </div>
      ))}
      <hr />
      <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, color: "var(--gija-color-text-strong)" }}>
        <span>Total</span>
        <span>€{total.toFixed(2)}</span>
      </div>
      <button style={{ width: "100%", background: "#A8431F", color: "white", padding: 12 }}>Pay now</button>
    </Card>
  );
}
