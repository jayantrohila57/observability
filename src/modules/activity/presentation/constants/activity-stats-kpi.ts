import type { LucideIcon } from "lucide-react";
import { ActivityIcon } from "lucide-react";

import { actionColors } from "@/lib/workflow-colors";

import type { ActivityStats } from "../../domain/activity.types";
import { ACTIVITY_EVENT_META } from "../../domain/activity-event-meta";

export type ActivityStatKey = Exclude<
  keyof ActivityStats,
  "byStatus" | "byPriority"
>;

export type ActivityStatKpiConfig = {
  label: string;
  key: ActivityStatKey;
  icon: LucideIcon;
  iconClassName: string;
  percentClassName?: string;
  showShareOfTotal: boolean;
  sparklineColor: string;
  sparklineVariant?: "area" | "line";
  sparklineFill?: "gradient" | "dots";
  sparklineCurve?: "monotone" | "linear" | "step";
  trendTooltipValueLabel?: string;
};

const KIND_SPARKLINE: Record<
  Exclude<ActivityStatKey, "total">,
  string
> = actionColors;

export const ACTIVITY_STAT_KPI: ActivityStatKpiConfig[] = [
  {
    label: "Total events",
    key: "total",
    icon: ActivityIcon,
    iconClassName: "text-muted-foreground",
    showShareOfTotal: false,
    sparklineColor: "var(--foreground)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "events",
  },
  ...(
    Object.keys(ACTIVITY_EVENT_META) as Exclude<ActivityStatKey, "total">[]
  ).map((kind) => {
    const meta = ACTIVITY_EVENT_META[kind];
    return {
      label: meta.label,
      key: kind,
      icon: meta.icon,
      iconClassName: meta.iconClassName,
      showShareOfTotal: true,
      sparklineColor: KIND_SPARKLINE[kind],
      sparklineVariant: "area" as const,
      sparklineFill: "dots" as const,
      sparklineCurve: "monotone" as const,
      trendTooltipValueLabel: kind,
    };
  }),
];
