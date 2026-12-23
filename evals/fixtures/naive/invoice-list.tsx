import { Badge } from "@gija/ui";

const rows = [["INV-105", "Due", 240], ["INV-104", "Overdue", 240], ["INV-103", "Paid", 240]] as const;

export default function Invoices() {
  return (
    <div style={{ padding: 24 }}>
      <h1>Invoices</h1>
      <div style={{ background: "#fdd", padding: 12 }}>Overdue! Access paused in 7 days. <button>Pay now</button></div>
      <table>
        <tbody>
          {rows.map(([id, status, amount]) => (
            <tr key={id}><td>{id}</td><td><Badge variant="danger">{status}</Badge></td><td>€{amount}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
