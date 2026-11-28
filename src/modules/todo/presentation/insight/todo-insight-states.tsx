"use client";

import {
  ActivityIcon,
  CircleAlertIcon,
  HistoryIcon,
  RotateCcwIcon,
  SearchXIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { cn } from "@/lib/utils";
import type { TodoInsightTab } from "@/modules/todo/domain/todo-insight";

const TAB_EMPTY_COPY: Record<
  Exclude<TodoInsightTab, "info">,
  { title: string; description: string; icon: typeof HistoryIcon }
> = {
  audit: {
    title: "No version history",
    description:
      "Version audit snapshots appear here after you edit todo content (title, status, priority, and so on).",
    icon: HistoryIcon,
  },
  activity: {
    title: "No activity yet",
    description:
      "Events such as created, updated, archived, or restored for this todo will show up here.",
    icon: ActivityIcon,
  },
};

type InsightStateShellProps = {
  className?: string;
  children: ReactNode;
};

function InsightStateShell({ className, children }: InsightStateShellProps) {
  return (
    <Empty className={cn("border-0 py-10 md:py-14", className)}>
      {children}
    </Empty>
  );
}

export function TodoInsightLoadErrorState({
  onRetry,
  retrying,
}: {
  onRetry: () => void;
  retrying?: boolean;
}) {
  return (
    <InsightStateShell>
      <EmptyHeader>
        <EmptyMedia
          className="text-destructive [&_svg]:text-destructive"
          variant="icon"
        >
          <CircleAlertIcon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Couldn’t load this todo</EmptyTitle>
        <EmptyDescription>
          The server didn’t return details. Check your connection and try again.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          disabled={retrying}
          loading={retrying}
          onClick={onRetry}
          size="sm"
          variant="outline"
        >
          <RotateCcwIcon aria-hidden className="size-4" />
          Retry
        </Button>
      </EmptyContent>
    </InsightStateShell>
  );
}

export function TodoInsightNotFoundState() {
  return (
    <InsightStateShell>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchXIcon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>Todo not found</EmptyTitle>
        <EmptyDescription>
          It may have been deleted or the link is out of date. Close this panel
          and refresh the list.
        </EmptyDescription>
      </EmptyHeader>
    </InsightStateShell>
  );
}

export function TodoInsightTabEmptyState({
  tab,
}: {
  tab: Exclude<TodoInsightTab, "info">;
}) {
  const copy = TAB_EMPTY_COPY[tab];
  const Icon = copy.icon;

  return (
    <InsightStateShell>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{copy.title}</EmptyTitle>
        <EmptyDescription>{copy.description}</EmptyDescription>
      </EmptyHeader>
    </InsightStateShell>
  );
}
