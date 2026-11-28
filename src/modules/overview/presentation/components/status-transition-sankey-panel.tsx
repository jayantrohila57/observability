"use client";

import { SankeyChart } from "@/components/ui/sankey-chart";
import { formatNumber } from "@/lib/format";
import type { StatusTransitionSankeyDatum } from "@/modules/activity/domain/activity.types";

const SUBHEADING_CLASS =
  "text-muted-foreground text-xs font-medium uppercase tracking-wide";

type StatusTransitionSankeyPanelProps = {
  title: string;
  datum: StatusTransitionSankeyDatum;
  emptyMessage: string;
};

function formatTransitionCount(value: number) {
  return `${formatNumber(value)} ${value === 1 ? "transition" : "transitions"}`;
}

export function StatusTransitionSankeyPanel({
  title,
  datum,
  emptyMessage,
}: StatusTransitionSankeyPanelProps) {
  return (
    <div className="flex h-full w-full min-w-0 flex-col gap-2">
      <h3 className={SUBHEADING_CLASS}>{title}</h3>
      {datum.links.length === 0 ? (
        <p className="text-muted-foreground text-sm">{emptyMessage}</p>
      ) : (
        <SankeyChart
          align="left"
          aria-label={title}
          className="min-h-56 w-full flex-1 lg:min-h-[17.5rem]"
          labelPosition="outside"
          linkOpacity={0.35}
          links={datum.links}
          nodePadding={14}
          nodeWidth={14}
          nodes={datum.nodes}
          showNodeValues
          showShares={false}
          sort={false}
          valueFormatter={formatTransitionCount}
          verticalAlign="top"
        />
      )}
    </div>
  );
}
