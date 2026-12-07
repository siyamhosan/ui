"use client";

import {
  CheckIcon,
  CopyIcon,
  KeyboardIcon,
  SettingsIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { IconButton } from "@/registry/bases/radix/components/icon-button";

export default function IconButtonDemo() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2">
        <IconButton aria-label="Save" icon={<CheckIcon />} tooltip />
        <IconButton aria-label="Cancel" icon={<XIcon />} tooltip />
        <IconButton
          aria-label="Copy link"
          icon={copied ? <CheckIcon /> : <CopyIcon />}
          tooltip
          tooltipLabel={copied ? "Copied" : undefined}
          onClick={() => {
            setCopied(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(false), 1500);
          }}
        />
      </div>
      <div className="flex items-center gap-2">
        <IconButton aria-label="Settings" icon={<SettingsIcon />} size="xs" />
        <IconButton
          aria-label="Settings"
          icon={<SettingsIcon />}
          variant="outline"
        />
        <IconButton
          aria-label="Settings"
          icon={<SettingsIcon />}
          variant="outline"
          size="md"
        />
        <IconButton
          aria-label="Keyboard shortcuts"
          icon={<KeyboardIcon />}
          kbd="?"
        />
      </div>
    </div>
  );
}
