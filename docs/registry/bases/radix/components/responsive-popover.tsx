"use client";

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";

import {
  type BreakpointName,
  breakpointQuery,
  contentHeightClass,
  type PopoverMode,
  resolveMode,
} from "@/registry/bases/radix/components/responsive-popover-logic";
import { cn } from "@/registry/bases/radix/lib/utils";
import { Button } from "@/registry/bases/radix/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/bases/radix/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/bases/radix/ui/popover";

const ModeContext = createContext<PopoverMode>("popover");

/** Returns the resolved mode so content can adapt, for example a list height. */
function useResponsivePopoverMode() {
  return use(ModeContext);
}

function usePhone(breakpoint: number | BreakpointName | undefined) {
  const query = breakpointQuery(breakpoint);
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

type ResponsivePopoverProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Desktop popover modality. */
  modal?: boolean;
  /** Width below which the drawer is used: a pixel value or sm, md or lg. Defaults to md. */
  breakpoint?: number | BreakpointName;
  /** Forces one presentation instead of following the viewport. */
  mode?: "auto" | PopoverMode;
  children: ReactNode;
};

function ResponsivePopover({
  open,
  defaultOpen = false,
  onOpenChange,
  modal,
  breakpoint,
  mode = "auto",
  children,
}: ResponsivePopoverProps) {
  const isPhone = usePhone(breakpoint);
  const resolved = resolveMode({ mode, isPhone });
  const [inner, setInner] = useState(defaultOpen);
  const current = open ?? inner;
  const change = (next: boolean) => {
    setInner(next);
    onOpenChange?.(next);
  };
  return (
    <ModeContext value={resolved}>
      {resolved === "drawer" ? (
        <Drawer open={current} onOpenChange={change}>
          {children}
        </Drawer>
      ) : (
        <Popover open={current} onOpenChange={change} modal={modal}>
          {children}
        </Popover>
      )}
    </ModeContext>
  );
}

function ResponsivePopoverTrigger(
  props: ComponentProps<typeof PopoverTrigger>,
) {
  const mode = useResponsivePopoverMode();
  return mode === "drawer" ? (
    <DrawerTrigger {...props} />
  ) : (
    <PopoverTrigger {...props} />
  );
}

type ResponsivePopoverContentProps = {
  /** Names the dialog; always rendered on phones. */
  title: string;
  description?: string;
  /** Shows the title visually in the desktop popover. */
  showTitle?: boolean;
  footer?: ReactNode;
  /** Label of the phone Done button; false hides it. */
  doneLabel?: string | false;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  /** Tailwind max-height class for the scrolling body. */
  maxHeight?: string;
  className?: string;
  children: ReactNode;
};

function ResponsivePopoverContent({
  title,
  description,
  showTitle = false,
  footer,
  doneLabel = "Done",
  align = "start",
  side,
  sideOffset,
  maxHeight,
  className,
  children,
}: ResponsivePopoverContentProps) {
  const mode = useResponsivePopoverMode();

  if (mode === "drawer") {
    return (
      <DrawerContent
        data-slot="responsive-popover-content"
        className="flex flex-col rounded-t-xl border-t border-edge bg-popover pb-[env(safe-area-inset-bottom)]"
      >
        <DrawerHeader className="gap-1 p-4 pb-2 text-left">
          <DrawerTitle className="text-base font-semibold">{title}</DrawerTitle>
          {description ? (
            <DrawerDescription className="text-sm text-muted-foreground">
              {description}
            </DrawerDescription>
          ) : null}
        </DrawerHeader>
        <div
          className={cn(
            "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-2",
            contentHeightClass("drawer", maxHeight),
          )}
        >
          {children}
        </div>
        {footer || doneLabel !== false ? (
          <DrawerFooter className="sticky bottom-0 gap-2 border-t border-edge bg-popover p-4">
            {footer}
            {doneLabel !== false ? (
              <DrawerClose asChild>
                <Button type="button" variant="outline" className="h-11 w-full">
                  {doneLabel}
                </Button>
              </DrawerClose>
            ) : null}
          </DrawerFooter>
        ) : null}
      </DrawerContent>
    );
  }

  return (
    <PopoverContent
      data-slot="responsive-popover-content"
      align={align}
      side={side}
      sideOffset={sideOffset}
      collisionPadding={8}
      aria-label={title}
      className={cn("flex flex-col gap-3 p-3", className)}
    >
      <div className={showTitle ? "grid gap-1" : "sr-only"}>
        <PopoverTitle className="text-sm">{title}</PopoverTitle>
        {description ? (
          <PopoverDescription className="text-xs">
            {description}
          </PopoverDescription>
        ) : null}
      </div>
      <div
        className={cn(
          "min-h-0 overflow-y-auto",
          contentHeightClass("popover", maxHeight),
        )}
      >
        {children}
      </div>
      {footer ? <div className="flex justify-end gap-2">{footer}</div> : null}
    </PopoverContent>
  );
}

export {
  ResponsivePopover,
  ResponsivePopoverContent,
  ResponsivePopoverTrigger,
  useResponsivePopoverMode,
};
export type { ResponsivePopoverContentProps, ResponsivePopoverProps };
