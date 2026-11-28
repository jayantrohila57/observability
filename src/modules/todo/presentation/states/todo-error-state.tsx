"use client";

import { CircleAlertIcon } from "lucide-react";
import type { ReactNode } from "react";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";

export type TodoErrorStateProps = {
  title: string;
  description: string;
  actions?: ReactNode;
  /** Table body: tall centered panel. Inline: compact banner-style block. */
  variant?: "panel" | "inline";
  className?: string;
};

/** Error state using the same Empty composition as coss ui. */
export function TodoErrorState({
  title,
  description,
  actions,
  variant = "panel",
  className,
}: TodoErrorStateProps) {
  const isPanel = variant === "panel";

  return (
    <Empty
      className={cn(
        isPanel
          ? "border-0"
          : "gap-4 rounded-xl border border-destructive/32 bg-destructive/4 px-6 py-8",
        className,
      )}
      role="alert"
    >
      <EmptyHeader>
        <EmptyMedia
          className="text-destructive [&_svg]:text-destructive"
          variant="icon"
        >
          <CircleAlertIcon aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {actions ? <EmptyContent>{actions}</EmptyContent> : null}
    </Empty>
  );
}
