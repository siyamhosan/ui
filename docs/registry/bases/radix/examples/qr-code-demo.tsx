import { QrCode } from "@/registry/bases/radix/components/qr-code";

export default function QrCodeDemo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <QrCode
        value="https://events.example.com/check-in/spring-open"
        label="Check-in link for Spring Open"
      />
      <p className="text-sm text-muted-foreground">Scan to check in.</p>
    </div>
  );
}
