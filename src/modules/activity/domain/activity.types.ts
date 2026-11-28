import type { TodoActivityKind } from "@/db/schema";
import type {
  TodoPriority,
  TodoStatus,
} from "@/modules/todo/domain/todo.types";

import type { ActivityHeatmapTab } from "./activity-heatmap-tabs";

export type ActivityStatKind = TodoActivityKind;

export type ActivityStats = {
  total: number;
  created: number;
  updated: number;
  archived: number;
  restored: number;
  deleted: number;
  byStatus: Record<TodoStatus, number>;
  byPriority: Record<TodoPriority, number>;
};

type ActivityStatsTrendKeys = Exclude<
  keyof ActivityStats,
  "byStatus" | "byPriority"
>;

export type ActivityStatsTrends = {
  [K in ActivityStatsTrendKeys]: number[];
};

export type ActivityHeatmapDatum = {
  date: string;
  value: number;
};

export type ActivityHeatmapBreakdownItem = {
  key: string;
  label: string;
  count: number;
};

export type ActivityHeatmapDay = {
  date: string;
  total: number;
  dominantKey: string | null;
  color: string;
  breakdown: ActivityHeatmapBreakdownItem[];
};

export type ActivityHeatmapLegendItem = {
  key: string;
  label: string;
  color: string;
};

export type ActivityHeatmapBoard = {
  tab: ActivityHeatmapTab;
  weeks: number;
  year: number;
  periodLabel: string;
  kpiTotal: number;
  kpiLabel: string;
  legend: ActivityHeatmapLegendItem[];
  days: ActivityHeatmapDay[];
};

export type StatusTransitionSankeyNode = {
  name: string;
  color?: string;
};

export type StatusTransitionSankeyLink = {
  source: string;
  target: string;
  value: number;
};

export type StatusTransitionSankeyDatum = {
  nodes: StatusTransitionSankeyNode[];
  links: StatusTransitionSankeyLink[];
};

export type StatusTransitionFlowCount = {
  label: string;
  count: number;
};

export type StatusTransitionInProgressSummary = {
  inboundTotal: number;
  outboundTotal: number;
  inbound: StatusTransitionFlowCount[];
  outbound: StatusTransitionFlowCount[];
};

export type StatusTransitionSankeyPair = {
  toInProgress: StatusTransitionSankeyDatum;
  fromInProgress: StatusTransitionSankeyDatum;
  inProgressSummary: StatusTransitionInProgressSummary;
};
