import { CodeBlock } from "@/registry/bases/radix/components/code-block";

const code = `curl https://api.example.com/v1/events \\
  -H "Authorization: Bearer $API_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{"name": "Spring Launch", "members": 16}'`;

export default function CodeBlockDemo() {
  return (
    <CodeBlock
      className="w-full max-w-xl"
      label="Create an event"
      code={code}
    />
  );
}
