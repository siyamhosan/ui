export type PreviewViewport = "desktop" | "mobile";

export const VIEWPORT_WIDTH: Record<PreviewViewport, string> = {
  desktop: "100%",
  mobile: "375px",
};

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function testSendMessage(
  status: "idle" | "sending" | "sent" | "failed",
  to: string,
  error?: string,
): string {
  switch (status) {
    case "sending":
      return `Sending test to ${to}`;
    case "sent":
      return `Test sent to ${to}`;
    case "failed":
      return error ? `Test failed: ${error}` : "Test failed";
    default:
      return "";
  }
}
