import { Progress, Avatar } from "@gija/ui";

export default function ImportStatus() {
  return (
    <div style={{ padding: 24 }}>
      <h1>Import</h1>
      <Avatar initials="ML" /> <span>Mia Lund</span>
      <Progress percent={75} />
      <p style={{ color: "#c00", marginTop: 12 }}>Error: files over 50 MB</p>
      <button>Retry</button>
    </div>
  );
}
