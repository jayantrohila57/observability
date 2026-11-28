export const TODO_INSIGHT_TABS = ["info", "audit", "activity"] as const;

export type TodoInsightTab = (typeof TODO_INSIGHT_TABS)[number];

export const TODO_INSIGHT_TAB_LABELS: Record<TodoInsightTab, string> = {
  info: "Info",
  audit: "Audit",
  activity: "Activity",
};

export const TODO_INSIGHT_TAB_DESCRIPTIONS: Record<TodoInsightTab, string> = {
  info: "Current todo snapshot — title, status, priority, and dates as they are now.",
  audit:
    "Version audit — content snapshots recorded after each edit (v1, v2, …).",
  activity:
    "Activity log — events such as created, updated, archived, restored, or deleted.",
};
