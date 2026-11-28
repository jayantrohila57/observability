import type { TodoActivityEvent } from "@/db/schema";

export type ActivityMonthGroup = {
  monthKey: string;
  label: string;
  items: TodoActivityEvent[];
};

const monthLabel = new Intl.DateTimeFormat(undefined, {
  month: "long",
  year: "numeric",
});

function monthKeyForDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function groupActivityEventsByMonth(
  items: TodoActivityEvent[],
): ActivityMonthGroup[] {
  const map = new Map<string, TodoActivityEvent[]>();

  for (const item of items) {
    const date = new Date(item.occurredAt);
    const monthKey = monthKeyForDate(date);
    const bucket = map.get(monthKey);
    if (bucket) {
      bucket.push(item);
    } else {
      map.set(monthKey, [item]);
    }
  }

  return [...map.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([monthKey, groupItems]) => {
      const [year, month] = monthKey.split("-").map(Number);
      return {
        monthKey,
        label: monthLabel.format(new Date(year, month - 1, 1)),
        items: groupItems,
      };
    });
}
