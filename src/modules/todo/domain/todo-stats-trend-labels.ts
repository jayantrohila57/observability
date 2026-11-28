import { TODO_STATS_TREND_DAYS } from "./todo.constants.stats";

/** Oldest → newest day labels aligned with stats trend series. */
export function buildTrendDayLabels(
  referenceDate: Date = new Date(),
): string[] {
  const anchor = new Date(referenceDate);
  anchor.setHours(12, 0, 0, 0);

  const labels: string[] = [];
  for (let i = TODO_STATS_TREND_DAYS - 1; i >= 0; i--) {
    const day = new Date(anchor);
    day.setDate(day.getDate() - i);
    labels.push(
      day.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
    );
  }
  return labels;
}
