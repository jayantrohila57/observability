import type { TodoStore } from "./todo-store.types";

export const selectActionsDisabled = (state: TodoStore) =>
  state.listLoading ||
  state.rowActionLoading ||
  state.bulkLoading ||
  state.formSaving;

export const selectDeleteDialogOpen = (state: TodoStore) =>
  state.pendingDeleteIds.length > 0;

export const selectRestoreDialogOpen = (state: TodoStore) =>
  state.pendingRestoreIds.length > 0;

export const selectBulkDialogOpen = (state: TodoStore) =>
  state.pendingBulkAction !== null;

export const selectListIsPending = (state: TodoStore) =>
  state.listLoading && state.items.length === 0;

export const selectListIsFetching = (state: TodoStore) => state.listFetching;

export const selectHasListFiltersActive = (state: TodoStore) =>
  state.search.trim().length > 0 ||
  state.statusFilter !== null ||
  state.priorityFilter !== null ||
  state.priorityBandFilter !== null ||
  state.dueDateRangeFilter !== null ||
  state.overdueFilter;
