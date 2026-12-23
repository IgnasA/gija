import { Input } from "@gija/ui";

export default function SignUp() {
  return (
    <form style={{ display: "grid", gap: 12, maxWidth: 400 }}>
      <h1>Create your account</h1>
      <Input placeholder="Full name" />
      <Input placeholder="Work email" helperText="Enter a full email address" />
      <select><option>Free</option><option>Team</option><option>Business</option></select>
      <textarea placeholder="What do you want to build?" />
      <label><input type="checkbox" /> I agree to the terms</label>
      <button style={{ background: "#A8431F", color: "white" }}>Create account</button>
    </form>
  );
}
