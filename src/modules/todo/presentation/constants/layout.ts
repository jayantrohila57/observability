import { DEFAULT_PAGE_SIZE } from "../../domain/todo.constants";

/** Fallback skeleton row count before the store page size is available. */
export const TODO_TABLE_SKELETON_ROWS = DEFAULT_PAGE_SIZE;

/** Minimum height for empty/error placeholders inside the scrollable body. */
export const TODO_TABLE_PLACEHOLDER_MIN_HEIGHT_CLASS = "min-h-80";

/** Stable row height aligned with skeleton rows. */
export const TODO_TABLE_ROW_MIN_HEIGHT_CLASS = "min-h-[3.25rem]";

/** Select column width (colgroup). */
export const TODO_TABLE_SELECT_COLUMN_CLASS = "w-10";

/** Select cell padding — matches card header px-4, checkbox flush left. */
export const TODO_TABLE_SELECT_CELL_CLASS = "w-10 ps-4 pe-1 align-middle";

export const TODO_TABLE_PLACEHOLDER_INNER_CLASS =
  "flex w-full items-center justify-center";

export const TODO_TABLE_COL_TITLE_CLASS = "w-[12.5rem]";
export const TODO_TABLE_COL_DESCRIPTION_CLASS = "w-[14.5rem]";
export const TODO_TABLE_COL_STATUS_CLASS = "w-[7.25rem]";
export const TODO_TABLE_COL_PRIORITY_CLASS = "w-[6.75rem]";
export const TODO_TABLE_COL_DUE_CLASS = "w-[6.25rem]";
export const TODO_TABLE_COL_ACTIONS_CLASS = "w-14";

export const TODO_TABLE_ELEMENT_CLASS =
  "w-full min-w-[46rem] table-fixed bg-card text-sm";

/** Scroll container: thumb-only scrollbar, card surface, shadcn scroll-fade on Y. */
export const TODO_TABLE_SCROLL_CLASS =
  "scrollbar-thumb-only scroll-fade-y scroll-fade-8 overscroll-contain bg-card [--scrollbar-surface:var(--card)]";
