import { Card } from "@gija/ui";

export default function Help() {
  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h1>Help</h1>
      <Card title="Billing" style={{ padding: 16 }}>
        <details><summary>When will I be charged?</summary><p style={{ color: "#666" }}>Monthly.</p></details>
        <details><summary>Do you offer refunds?</summary><p style={{ color: "#666" }}>Yes.</p></details>
      </Card>
      <p>Still stuck? <a href="/contact" style={{ color: "#A8431F" }}>Contact us</a></p>
    </div>
  );
}
