"use client";

import { ArrowRight } from "lucide-react";

import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { statusColors } from "@/lib/workflow-colors";
import type { StatusTransitionInProgressSummary } from "@/modules/activity/domain/activity.types";
import { STATUS_LABELS } from "@/modules/todo/domain/todo.constants";

const SUBHEADING_CLASS =
  "text-muted-foreground text-xs font-medium uppercase tracking-wide";

type StatusTransitionHubBridgeProps = {
  summary: StatusTransitionInProgressSummary;
  className?: string;
};

export function StatusTransitionHubBridge({
  summary,
  className,
}: StatusTransitionHubBridgeProps) {
  const statusLabel = STATUS_LABELS.in_progress;
  const hasData = summary.inboundTotal > 0 || summary.outboundTotal > 0;

  return (
    <div
      className={cn(
        "flex h-full min-h-56 w-full min-w-0 flex-col gap-2 lg:min-h-[17.5rem] lg:w-[8.75rem] lg:shrink-0",
        className,
      )}
    >
      <p className={cn(SUBHEADING_CLASS, "invisible select-none")} aria-hidden>
        Hub
      </p>
      <div
        className={cn(
          "border-border bg-muted/15 flex min-h-0 flex-1 flex-col items-center justify-center gap-4 rounded-lg border px-3 py-4",
        )}
      >
        {!hasData ? (
          <p className="text-muted-foreground text-center text-xs">
            No hub flow yet.
          </p>
        ) : (
          <>
            <div className="flex w-full flex-col items-center gap-1">
              <span className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
                Inbound
              </span>
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-2xl text-foreground tabular-nums tracking-tight">
                  {formatNumber(summary.inboundTotal)}
                </span>
                <ArrowRight
                  aria-hidden
                  className="text-muted-foreground size-4 shrink-0"
                />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div
                aria-hidden
                className="w-3.5 rounded-sm"
                style={{
                  height: "3.25rem",
                  backgroundColor: statusColors.in_progress,
                }}
              />
              <span className="text-foreground text-center text-sm font-medium leading-tight">
                {statusLabel}
              </span>
            </div>

            <div className="flex w-full flex-col items-center gap-1">
              <span className="text-muted-foreground text-[10px] font-medium tracking-wide uppercase">
                Outbound
              </span>
              <div className="flex items-center gap-1.5">
                <ArrowRight
                  aria-hidden
                  className="text-muted-foreground size-4 shrink-0"
                />
                <span className="font-semibold text-2xl text-foreground tabular-nums tracking-tight">
                  {formatNumber(summary.outboundTotal)}
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
