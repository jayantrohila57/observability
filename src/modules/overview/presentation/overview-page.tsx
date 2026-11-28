"use client";

import { useEffect, useState } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import type { StatusTransitionSankeyPair } from "@/modules/activity/domain/activity.types";
import { STATUS_LABELS } from "@/modules/todo/domain/todo.constants";
import { TodoFloatingPanelShell } from "@/modules/todo/presentation/components/todo-floating-panel-shell";
import { TodoScreenContent } from "@/modules/todo/presentation/components/todo-screen-content";
import { client } from "@/orpc/client";
import { OverviewActivityHeatmapBoard } from "./components/activity-heatmap-board";
import { OverviewTodoStatsSection } from "./components/overview-todo-stats-section";
import { StatusTransitionHubBridge } from "./components/status-transition-hub-bridge";
import { StatusTransitionSankeyPanel } from "./components/status-transition-sankey-panel";

const SECTION_HEADING_CLASS =
  "font-semibold text-base tracking-tight text-foreground";

const TRANSITION_CHART_SKELETON_CLASS =
  "min-h-56 w-full rounded-md lg:min-h-[17.5rem]";

const EMPTY_TRANSITIONS: StatusTransitionSankeyPair = {
  toInProgress: { nodes: [], links: [] },
  fromInProgress: { nodes: [], links: [] },
  inProgressSummary: {
    inboundTotal: 0,
    outboundTotal: 0,
    inbound: [],
    outbound: [],
  },
};

export function OverviewPage() {
  const [statusTransitions, setStatusTransitions] =
    useState<StatusTransitionSankeyPair | null>(null);
  const [statusTransitionsError, setStatusTransitionsError] = useState<
    string | null
  >(null);

  useEffect(() => {
    let cancelled = false;

    void client.activity
      .statusTransitions()
      .then((data) => {
        if (!cancelled) {
          setStatusTransitions(data);
          setStatusTransitionsError(null);
        }
      })
      .catch((cause) => {
        if (!cancelled) {
          setStatusTransitions(EMPTY_TRANSITIONS);
          setStatusTransitionsError(
            cause instanceof Error
              ? cause.message
              : "Unable to load status transitions.",
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const hasAnyTransition =
    statusTransitions !== null &&
    (statusTransitions.toInProgress.links.length > 0 ||
      statusTransitions.fromInProgress.links.length > 0);

  return (
    <TodoScreenContent className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
      <OverviewTodoStatsSection />

      <TodoFloatingPanelShell
        className="w-full"
        innerClassName="w-full px-4 py-4 sm:px-5 sm:py-5"
      >
        <div className="flex w-full min-w-0 flex-col gap-3">
          <h2 className={SECTION_HEADING_CLASS}>Activity heatmap</h2>
          <OverviewActivityHeatmapBoard />
        </div>
      </TodoFloatingPanelShell>

      <TodoFloatingPanelShell
        className="w-full"
        innerClassName="flex w-full min-w-0 flex-col gap-4 px-2 py-4 sm:px-3 sm:py-5"
      >
        <h2 className={SECTION_HEADING_CLASS}>Task status transitions</h2>
        {statusTransitionsError ? (
          <p className="text-destructive text-sm" role="alert">
            {statusTransitionsError}
          </p>
        ) : null}
        {statusTransitions === null ? (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <Skeleton className="h-3 w-36 rounded" />
              <Skeleton className={TRANSITION_CHART_SKELETON_CLASS} />
            </div>
            <Skeleton className="min-h-56 w-full rounded-lg lg:min-h-[17.5rem] lg:w-[8.75rem]" />
            <div className="flex min-w-0 flex-col gap-2">
              <Skeleton className="h-3 w-40 rounded" />
              <Skeleton className={TRANSITION_CHART_SKELETON_CLASS} />
            </div>
          </div>
        ) : !hasAnyTransition ? (
          <p className="text-muted-foreground text-sm">
            No status changes in activity yet. Update todos to build this flow.
          </p>
        ) : (
          <div className="grid min-w-0 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-4">
            <div className="min-w-0">
              <StatusTransitionSankeyPanel
                datum={statusTransitions.toInProgress}
                emptyMessage="No moves into In progress yet."
                title={`Into ${STATUS_LABELS.in_progress}`}
              />
            </div>
            <StatusTransitionHubBridge
              summary={statusTransitions.inProgressSummary}
            />
            <div className="min-w-0">
              <StatusTransitionSankeyPanel
                datum={statusTransitions.fromInProgress}
                emptyMessage="No moves out of In progress yet."
                title={`Out of ${STATUS_LABELS.in_progress}`}
              />
            </div>
          </div>
        )}
        {hasAnyTransition ? (
          <p className="text-muted-foreground text-xs">
            Transition counts from the activity log; per-route detail is on the
            sankey charts.
          </p>
        ) : null}
      </TodoFloatingPanelShell>
    </TodoScreenContent>
  );
}
