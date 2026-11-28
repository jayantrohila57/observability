"use client";

import { CalendarIcon, CopyIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sheet,
  SheetDescription,
  SheetHeader,
  SheetPopup,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/ui/tabs";
import { toastManager } from "@/components/ui/toast";
import type { Todo } from "@/db/schema";
import { cn } from "@/lib/utils";
import { todoListScopeSchema } from "@/modules/todo/application/todo-list-scope";
import {
  displayDueDate,
  isDueDateOverdue,
} from "@/modules/todo/domain/todo.constants";
import {
  TODO_INSIGHT_TAB_DESCRIPTIONS,
  TODO_INSIGHT_TAB_LABELS,
  type TodoInsightTab,
} from "@/modules/todo/domain/todo-insight";
import {
  TodoPriorityBadge,
  TodoStatusBadge,
} from "./components/todo-table-cells";
import { TODO_SIDE_SHEET_POPUP_CLASS } from "./constants/todo-sheet";
import { useTodoInsightData } from "./hooks/use-todo-insight-data";
import { useTodoListStore } from "./hooks/use-todo-list-store";
import { TodoInsightActionsBar } from "./insight/todo-insight-actions-bar";
import { TodoInsightActivityPanel } from "./insight/todo-insight-activity-panel";
import { TodoInsightAuditPanel } from "./insight/todo-insight-audit-panel";
import { TodoInsightInfoPanel } from "./insight/todo-insight-info-panel";
import {
  TodoInsightLoadErrorState,
  TodoInsightNotFoundState,
} from "./insight/todo-insight-states";
import { formatTodoInsightShortId } from "./insight/todo-insight-summary";

const INSIGHT_TABS = [
  "info",
  "audit",
  "activity",
] as const satisfies readonly TodoInsightTab[];

type InsightPanelShellProps = {
  loading: boolean;
  error: "fetch" | "not_found" | null;
  tab: TodoInsightTab;
  onRetry: () => void;
  children: ReactNode;
};

function InsightPanelShell({
  loading,
  error,
  tab,
  onRetry,
  children,
}: InsightPanelShellProps) {
  if (loading) {
    return <InsightPanelSkeleton tab={tab} />;
  }
  if (error === "fetch") {
    return <TodoInsightLoadErrorState onRetry={onRetry} />;
  }
  if (error === "not_found") {
    return <TodoInsightNotFoundState />;
  }
  return children;
}

function TodoInsightSheetHeader({
  todo,
  loading,
  insightTab,
  shortId,
  onCopyId,
}: {
  todo: Todo | null;
  loading: boolean;
  insightTab: TodoInsightTab;
  shortId: string | null;
  onCopyId: () => void;
}) {
  const description = todo?.description?.trim();

  return (
    <SheetHeader className="shrink-0 gap-3 border-border/60 border-b px-5 pb-4">
      <div className="flex items-start justify-between gap-3 pe-6">
        {loading ? (
          <Skeleton className="h-5 w-32" />
        ) : (
          <SheetTitle className="flex items-center gap-2 font-mono text-base tracking-tight">
            {shortId ?? "Todo insight"}
            {todo ? (
              <Button
                aria-label="Copy task ID"
                className="size-7 shrink-0"
                onClick={onCopyId}
                size="icon"
                type="button"
                variant="ghost"
              >
                <CopyIcon className="size-3.5" />
              </Button>
            ) : null}
          </SheetTitle>
        )}
      </div>

      <SheetDescription className="text-start">
        {TODO_INSIGHT_TAB_DESCRIPTIONS[insightTab]}
      </SheetDescription>

      {loading ? (
        <div className="space-y-2 pt-1">
          <Skeleton className="h-6 w-4/5 max-w-sm" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-6 w-56" />
        </div>
      ) : todo ? (
        <div className="space-y-2.5 pt-1">
          <h2 className="font-semibold text-lg text-pretty leading-snug">
            {todo.title}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed">
            {description ?? "No description"}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <TodoStatusBadge status={todo.status} />
            <TodoPriorityBadge priority={todo.priority} />
            <Badge
              className={cn(
                isDueDateOverdue(todo.dueDate, todo.status) &&
                  "border-destructive/30 text-destructive",
              )}
              size="sm"
              variant="outline"
            >
              <CalendarIcon aria-hidden className="size-3.5 opacity-80" />
              Due {displayDueDate(todo.dueDate)}
            </Badge>
            <Badge size="sm" variant="secondary">
              v{todo.version}
            </Badge>
          </div>
        </div>
      ) : null}
    </SheetHeader>
  );
}

export function TodoInsightSheet() {
  const insightOpen = useTodoListStore((state) => state.insightOpen);
  const insightTodoId = useTodoListStore((state) => state.insightTodoId);
  const insightTab = useTodoListStore((state) => state.insightTab);
  const listScope = useTodoListStore((state) => state.listScope);
  const setInsightOpen = useTodoListStore((state) => state.setInsightOpen);
  const setInsightTab = useTodoListStore((state) => state.setInsightTab);
  const openEdit = useTodoListStore((state) => state.openEdit);

  const { todo, versions, activity, loading, error, retry } =
    useTodoInsightData(insightTodoId, insightOpen);

  const shortId = insightTodoId
    ? formatTodoInsightShortId(todo?.id ?? insightTodoId)
    : null;

  const copyTodoId = async () => {
    if (!todo) return;
    try {
      await navigator.clipboard.writeText(todo.id);
      toastManager.add({
        title: "Copied task ID",
        description: formatTodoInsightShortId(todo.id),
        type: "success",
      });
    } catch {
      toastManager.add({
        title: "Could not copy",
        type: "error",
      });
    }
  };

  const canEdit =
    todo &&
    listScope === todoListScopeSchema.active &&
    !todo.archivedAt &&
    !todo.deletedAt;

  return (
    <Sheet open={insightOpen} onOpenChange={setInsightOpen}>
      <SheetPopup className={TODO_SIDE_SHEET_POPUP_CLASS} variant="inset">
        <TodoInsightSheetHeader
          insightTab={insightTab}
          loading={loading}
          onCopyId={() => void copyTodoId()}
          shortId={shortId}
          todo={todo}
        />

        <Tabs
          className="flex min-h-0 flex-1 flex-col"
          onValueChange={(value) => setInsightTab(value as TodoInsightTab)}
          value={insightTab}
        >
          <div className="flex shrink-0 border-border/60 border-b px-5">
            <TabsList
              className="h-10 w-fit max-w-full justify-start gap-6"
              variant="underline"
            >
              {INSIGHT_TABS.map((tab) => (
                <TabsTab key={tab} value={tab}>
                  {TODO_INSIGHT_TAB_LABELS[tab]}
                  {tab === "activity" && todo && activity.length > 0 ? (
                    <span className="ms-1.5 rounded-md bg-muted px-1.5 py-0.5 font-medium text-[10px] text-muted-foreground tabular-nums">
                      {activity.length}
                    </span>
                  ) : null}
                  {tab === "audit" && todo && versions.length > 0 ? (
                    <span className="ms-1.5 rounded-md bg-muted px-1.5 py-0.5 font-medium text-[10px] text-muted-foreground tabular-nums">
                      {versions.length}
                    </span>
                  ) : null}
                </TabsTab>
              ))}
            </TabsList>
          </div>

          <TabsPanel
            className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden"
            value="info"
          >
            <ScrollArea className="min-h-0 flex-1" fill overscrollContain>
              <div className="px-5 py-4">
                <InsightPanelShell
                  error={error}
                  loading={loading}
                  onRetry={retry}
                  tab="info"
                >
                  {todo ? <TodoInsightInfoPanel todo={todo} /> : null}
                </InsightPanelShell>
              </div>
            </ScrollArea>
          </TabsPanel>

          <TabsPanel
            className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden"
            value="audit"
          >
            <ScrollArea className="min-h-0 flex-1" fill overscrollContain>
              <div className="px-5 py-4">
                <InsightPanelShell
                  error={error}
                  loading={loading}
                  onRetry={retry}
                  tab="audit"
                >
                  {todo ? (
                    <TodoInsightAuditPanel
                      currentVersion={todo.version}
                      versions={versions}
                    />
                  ) : null}
                </InsightPanelShell>
              </div>
            </ScrollArea>
          </TabsPanel>

          <TabsPanel
            className="flex min-h-0 flex-1 flex-col data-[hidden]:hidden"
            value="activity"
          >
            <ScrollArea className="min-h-0 flex-1" fill overscrollContain>
              <div className="px-5 py-4">
                <InsightPanelShell
                  error={error}
                  loading={loading}
                  onRetry={retry}
                  tab="activity"
                >
                  {todo ? <TodoInsightActivityPanel events={activity} /> : null}
                </InsightPanelShell>
              </div>
            </ScrollArea>
          </TabsPanel>
        </Tabs>

        {todo ? (
          <TodoInsightActionsBar
            canEdit={Boolean(canEdit)}
            onAfterMutation={retry}
            onEdit={() => {
              setInsightOpen(false);
              openEdit(todo);
            }}
            todoId={todo.id}
          />
        ) : null}
      </SheetPopup>
    </Sheet>
  );
}

function InsightPanelSkeleton({ tab }: { tab: TodoInsightTab }) {
  return (
    <div className="flex flex-col gap-4">
      <Skeleton className="h-3 w-24" />
      {tab === "info" ? (
        <>
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </>
      ) : (
        <>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </>
      )}
    </div>
  );
}
