/** Rounded share of `total` (0–100), or null when total is zero. */
export function todoStatSharePercent(
  value: number,
  total: number,
): number | null {
  if (total <= 0) {
    return null;
  }
  return Math.round((value / total) * 100);
}

export type SparklineDirection = "rising" | "falling" | "stable";

export type SparklineTrendSummary = {
  changePercent: number | null;
  direction: SparklineDirection;
  directionLabel: string;
};

const STABLE_THRESHOLD = 2;

function sumSeries(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0);
}

/** Compares the latest half of the series to the prior half (daily buckets). */
export function summarizeSparklineTrend(
  series: number[],
  options?: { invertDirectionLabels?: boolean },
): SparklineTrendSummary {
  if (series.length < 2) {
    return {
      changePercent: null,
      direction: "stable",
      directionLabel: "Stable",
    };
  }

  const midpoint = Math.floor(series.length / 2);
  const prior = sumSeries(series.slice(0, midpoint));
  const recent = sumSeries(series.slice(midpoint));

  let changePercent: number | null;
  if (prior === 0 && recent === 0) {
    changePercent = 0;
  } else if (prior === 0) {
    changePercent = 100;
  } else {
    changePercent = Math.round(((recent - prior) / prior) * 1000) / 10;
  }

  let direction: SparklineDirection = "stable";
  if (changePercent !== null) {
    if (changePercent > STABLE_THRESHOLD) {
      direction = "rising";
    } else if (changePercent < -STABLE_THRESHOLD) {
      direction = "falling";
    }
  }

  const directionLabel = (() => {
    if (direction === "stable") {
      return "Stable";
    }
    if (options?.invertDirectionLabels) {
      return direction === "falling" ? "Easing" : "Rising";
    }
    return direction === "rising" ? "Rising" : "Falling";
  })();

  return { changePercent, direction, directionLabel };
}

export function formatSignedPercent(value: number | null): string {
  if (value === null) {
    return "—";
  }
  if (value === 0) {
    return "0%";
  }
  const sign = value > 0 ? "+" : "";
  return `${sign}${value}%`;
}
