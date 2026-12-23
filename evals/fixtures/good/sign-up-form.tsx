import { Button, Checkbox, Input, RadioGroup, Stack, Text, Textarea } from "@gija/ui";

export default function SignUp() {
  return (
    <Stack as="form" gap={4}>
      <Text as="h1" variant="heading">Create your account</Text>
      <Input label="Full name" autoComplete="name" required />
      <Input label="Work email" type="email" autoComplete="email" defaultValue="sam@" error="Enter a full email address" required />
      <RadioGroup
        label="Plan"
        defaultValue="team"
        options={[
          { value: "free", label: "Free", hint: "One project, just you" },
          { value: "team", label: "Team", hint: "Unlimited projects, up to 20 people" },
          { value: "business", label: "Business", hint: "Single sign-on and audit log" },
        ]}
      />
      <Textarea label="What do you want to build? (optional)" rows={3} />
      <Checkbox label="I agree to the terms" required />
      <Button type="submit" fullWidth>Create account</Button>
    </Stack>
  );
}
