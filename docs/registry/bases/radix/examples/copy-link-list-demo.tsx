import { CopyLinkList } from "@/registry/bases/radix/components/copy-link-list";

export default function CopyLinkListDemo() {
  return (
    <CopyLinkList
      className="w-full max-w-xl"
      label="feed links"
      links={[
        {
          id: "program",
          label: "Program feed",
          description: "Full match view for the stream",
          url: "https://live.example.com/feeds/spring-cup/program?token=9f3a1c7e22b84d",
        },
        {
          id: "overlay",
          label: "Scoreboard overlay",
          url: "https://live.example.com/overlay/spring-cup",
        },
        {
          id: "camera",
          label: "Camera 1",
          description: "Raw feed, not a page",
          url: "https://live.example.com/feeds/spring-cup/cam/1",
          noOpen: true,
        },
        {
          id: "invite",
          label: "Team invite",
          url: "https://reg.example.com/invite/zzz",
          disabledReason: "Token revoked",
        },
      ]}
    />
  );
}
