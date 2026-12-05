import {
  type EvidenceItem,
  EvidenceViewer,
} from "@/registry/bases/radix/components/evidence-viewer";

function shot(title: string, body: string, hue: number): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="100%" height="100%" fill="hsl(${hue} 40% 24%)"/><rect x="40" y="40" width="720" height="64" rx="8" fill="hsl(${hue} 40% 34%)"/><text x="60" y="84" font-family="sans-serif" font-size="28" fill="white">${title}</text><text x="60" y="300" font-family="monospace" font-size="22" fill="hsl(${hue} 60% 80%)">${body}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const ITEMS: EvidenceItem[] = [
  {
    id: "e1",
    kind: "image",
    name: "scoreboard-final.png",
    src: shot("Scoreboard", "Final score  3 - 1", 210),
    meta: { width: 800, height: 600, bytes: 245_000 },
    caption: "Added after the final match",
    uploadedBy: "Ana Costa",
    uploadedAt: "2026-06-01T12:00:00Z",
    text: "BRAVO UNITED 3\nDELTA FIVE 1\nMAP: Harbor  TIME 41:07",
  },
  {
    id: "e2",
    kind: "image",
    name: "lobby-screenshot.png",
    src: shot("Lobby", "8 of 10 players ready", 30),
    meta: { width: 800, height: 600, bytes: 1_800_000 },
  },
  {
    id: "e3",
    kind: "link",
    name: "Match recording",
    src: "https://example.com/videos/123456789",
  },
];

export default function EvidenceViewerDemo() {
  return <EvidenceViewer className="w-full max-w-xl" items={ITEMS} />;
}
