import { ImageIcon } from "lucide-react";

import { AspectRatio } from "@/registry/bases/radix/ui/aspect-ratio";

export default function AspectRatioDemo() {
  return (
    <div className="w-full max-w-sm">
      <AspectRatio
        ratio={16 / 9}
        className="flex flex-col items-center justify-center gap-2 rounded-lg border border-edge bg-muted text-muted-foreground"
      >
        <ImageIcon className="size-8" />
        <span className="text-sm">16:9</span>
      </AspectRatio>
    </div>
  );
}
