import { CopyLinkList } from "@/registry/bases/radix/components/copy-link-list";

export default function CopyLinkListSecretDemo() {
  return (
    <CopyLinkList
      className="w-full max-w-xl"
      label="camera links"
      density="compact"
      links={[
        {
          id: "feed",
          label: "All cameras",
          description: "Every camera in one view.",
          url: "https://cam.example.com/feed?key=9f3a1c7e22b84d&view=all",
          secret: true,
        },
        {
          id: "stage",
          label: "Stage camera",
          description: "Main stage.",
          url: null,
          secret: true,
          disabledReason: "No camera address set yet.",
        },
        {
          id: "team",
          label: "Team camera",
          description: "Night Owls",
          url: "https://cam.example.com/feed?key=9f3a1c7e22b84d&view=team&id=t1",
          secret: true,
        },
      ]}
    />
  );
}
