export const TODO_LIST_PRIORITY_BAND = {
  highUrgent: "high_urgent",
} as const;

export const TODO_LIST_PRIORITY_BAND_VALUES = [
  TODO_LIST_PRIORITY_BAND.highUrgent,
] as const;

export type TodoListPriorityBand =
  (typeof TODO_LIST_PRIORITY_BAND_VALUES)[number];

export function isTodoListPriorityBand(
  value: string,
): value is TodoListPriorityBand {
  return (TODO_LIST_PRIORITY_BAND_VALUES as readonly string[]).includes(value);
}
