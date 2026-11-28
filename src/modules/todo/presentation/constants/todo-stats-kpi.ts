import type { LucideIcon } from "lucide-react";
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CircleDotIcon,
  CircleIcon,
  ListTodoIcon,
} from "lucide-react";

import type { TodoStats } from "../../domain/todo.types";

export type TodoStatKey = keyof TodoStats;

export type TodoStatKpiConfig = {
  label: string;
  key: TodoStatKey;
  icon: LucideIcon;
  iconClassName: string;
  percentClassName?: string;
  showShareOfTotal: boolean;
  sparklineColor: string;
  sparklineVariant?: "area" | "line";
  sparklineFill?: "gradient" | "dots";
  sparklineCurve?: "monotone" | "linear" | "step";
  /** Shown in sparkline hover tooltip after the count. */
  trendTooltipValueLabel?: string;
  invertSparklineDirection?: boolean;
  accessibilityHint?: string;
};

export const TODO_STAT_KPI: TodoStatKpiConfig[] = [
  {
    label: "Total",
    key: "total",
    icon: ListTodoIcon,
    iconClassName: "text-muted-foreground",
    showShareOfTotal: false,
    sparklineColor: "var(--foreground)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "created",
  },
  {
    label: "To do",
    key: "todo",
    icon: CircleIcon,
    iconClassName: "text-muted-foreground",
    percentClassName: "text-muted-foreground",
    showShareOfTotal: true,
    sparklineColor: "var(--muted-foreground)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "created",
  },
  {
    label: "In progress",
    key: "inProgress",
    icon: CircleDotIcon,
    iconClassName: "text-blue-500",
    percentClassName: "text-blue-600 dark:text-blue-400",
    showShareOfTotal: true,
    sparklineColor: "var(--color-blue-500)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "updated",
  },
  {
    label: "Done",
    key: "done",
    icon: CheckCircle2Icon,
    iconClassName: "text-emerald-500",
    percentClassName: "text-emerald-600 dark:text-emerald-400",
    showShareOfTotal: true,
    sparklineColor: "var(--color-emerald-500)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "completed",
  },
  {
    label: "Overdue",
    key: "overdue",
    icon: AlertCircleIcon,
    iconClassName: "text-destructive",
    percentClassName: "text-destructive",
    showShareOfTotal: true,
    sparklineColor: "var(--destructive)",
    sparklineVariant: "area",
    sparklineFill: "dots",
    sparklineCurve: "monotone",
    trendTooltipValueLabel: "overdue",
    invertSparklineDirection: true,
    accessibilityHint:
      "Open tasks past their due date. Share is of all todos, not status buckets.",
  },
];
