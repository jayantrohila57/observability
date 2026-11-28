import { useMemo } from "react";
import { useShallow } from "zustand/react/shallow";

import {
  selectActionsDisabled,
  selectHasListFiltersActive,
  selectListIsFetching,
  selectListIsPending,
} from "../../state/todo.selectors";
import { useTodoStore } from "../../state/use-todo-store";
import type {
  TodoListTableFooterState,
  TodoListTableHeaderState,
} from "../components/todo-list-table-layout";

export function useTodoListCardState() {
  const list = useTodoStore(
    useShallow((state) => ({
      items: state.items,
      page: state.page,
      pageSize: state.pageSize,
      total: state.total,
      totalPages: state.totalPages,
      selectedIds: state.selectedIds,
      sortBy: state.sortBy,
      sortOrder: state.sortOrder,
      listError: state.listError,
      setPage: state.setPage,
      setPageSize: state.setPageSize,
      toggleListSort: state.toggleListSort,
      clearListFilters: state.clearListFilters,
      toggleSelection: state.toggleSelection,
      toggleAllOnPage: state.toggleAllOnPage,
      openEdit: state.openEdit,
      openCreate: state.openCreate,
      changeStatus: state.changeStatus,
      requestDelete: state.requestDelete,
      retryList: state.retryList,
    })),
  );

  const isPending = useTodoStore(selectListIsPending);
  const isFetching = useTodoStore(selectListIsFetching);
  const hasActiveFilters = useTodoStore(selectHasListFiltersActive);
  const actionsDisabled = useTodoStore(selectActionsDisabled);

  const { allSelected, someSelected } = useMemo(() => {
    const visibleIds = list.items.map((todo) => todo.id);
    const selectedVisibleIds = visibleIds.filter((id) =>
      list.selectedIds.includes(id),
    );
    const allSelected =
      visibleIds.length > 0 && selectedVisibleIds.length === visibleIds.length;
    const someSelected = selectedVisibleIds.length > 0 && !allSelected;
    return { visibleIds, allSelected, someSelected };
  }, [list.items, list.selectedIds]);

  const showError = !isPending && Boolean(list.listError);
  const showEmpty = !isPending && !list.listError && list.items.length === 0;
  const headerSelectDisabled = isPending || showError || showEmpty;

  const tableHeader: TodoListTableHeaderState = {
    allSelected,
    columnSortDisabled: headerSelectDisabled || isFetching,
    onToggleAll: list.toggleAllOnPage,
    onToggleColumnSort: list.toggleListSort,
    selectAllDisabled: headerSelectDisabled,
    someSelected,
    sortBy: list.sortBy,
    sortOrder: list.sortOrder,
  };

  const footer: TodoListTableFooterState = isPending
    ? { mode: "loading" }
    : {
        mode: "pagination",
        isFetching,
        onNext: () => list.setPage(list.page + 1),
        onPageSizeChange: list.setPageSize,
        onPrevious: () => list.setPage(list.page - 1),
        page: list.page,
        pageCount: list.items.length,
        pageSize: list.pageSize,
        total: list.total,
        totalPages: list.totalPages,
      };

  return {
    ...list,
    actionsDisabled,
    footer,
    hasActiveFilters,
    isFetching,
    isPending,
    showEmpty,
    showError,
    tableHeader,
  };
}
