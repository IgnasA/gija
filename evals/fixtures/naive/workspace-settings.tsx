export default function WorkspaceSettings() {
  return (
    <div style={{ padding: 24 }}>
      <p>Workspaces / Northwind / Settings</p>
      <h1>Settings</h1>
      <div style={{ display: "flex", gap: 16, borderBottom: "1px solid #ddd" }}>
        <button style={{ color: "#A8431F" }}>General</button>
        <button>Members</button>
        <button>Billing</button>
      </div>
      <label><input type="checkbox" defaultChecked /> Email notifications</label>
      <label><input type="checkbox" /> Weekly summary</label>
      <select><option>Vilnius</option></select>
    </div>
  );
}
