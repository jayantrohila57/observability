"use client";

import type { LucideIcon } from "lucide-react";
import type React from "react";

import {
  PreviewCard,
  PreviewCardPopup,
  PreviewCardTrigger,
} from "@/components/ui/preview-card";
import { cn } from "@/lib/utils";

type TodoTableTextPreviewProps = {
  text: string | null | undefined;
  className?: string;
  previewTitle?: string;
  previewIcon?: LucideIcon;
  details?: React.ReactNode;
  empty?: React.ReactNode;
};

const PREVIEW_CARD_CLASS =
  "flex min-h-[5.5rem] min-w-[16rem] w-[min(22rem,calc(100vw-2rem))] flex-col gap-0 p-0";

export function TodoTableTextPreview({
  text,
  className,
  previewTitle,
  previewIcon: PreviewIcon,
  details,
  empty = "—",
}: TodoTableTextPreviewProps) {
  const value = text?.trim();

  if (!value) {
    return (
      <span className={cn("text-sm text-muted-foreground", className)}>
        {empty}
      </span>
    );
  }

  return (
    <PreviewCard>
      <PreviewCardTrigger
        className={cn(
          "block w-full max-w-full cursor-default truncate text-left outline-none",
          "rounded-sm focus-visible:ring-2 focus-visible:ring-ring/50",
          className,
        )}
      >
        {value}
      </PreviewCardTrigger>
      <PreviewCardPopup align="start" className={PREVIEW_CARD_CLASS} side="top">
        {previewTitle ? (
          <div className="flex min-h-10 items-center gap-2 border-b border-border/70 px-3 py-2">
            {PreviewIcon ? (
              <PreviewIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground"
              />
            ) : null}
            <span className="font-medium text-foreground text-xs">
              {previewTitle}
            </span>
          </div>
        ) : null}
        <div className="min-h-[3.25rem] flex-1 px-3 py-2.5">
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
            {value}
          </p>
        </div>
        {details ? (
          <div className="border-t border-border/70 bg-muted/20 px-3 py-2.5">
            {details}
          </div>
        ) : null}
      </PreviewCardPopup>
    </PreviewCard>
  );
}
