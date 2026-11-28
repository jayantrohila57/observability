import { create } from "zustand";
import type { UpdateTodoPayload } from "../application/ports/todo.repository";
import { pickDefinedUpdatePayload } from "../application/services/bulk-update-payload";
import {
  bulkArchiveTodos,
  bulkPermanentDeleteTodos,
  bulkRestoreTodos,
  bulkUpdateTodos,
} from "../application/services/todo-bulk.service";
import { todoActionToast } from "../application/todo-action-toast";
import { todoListScopeSchema } from "../application/todo-list-scope";
import {
  DEFAULT_ARCHIVE_LIST_SORT,
  DEFAULT_LIST_SORT,
  DEFAULT_PAGE_SIZE,
  PRIORITY_LABELS,
  SEARCH_DEBOUNCE_MS,
  STATUS_LABELS,
  TODO_COLUMN_DEFAULT_SORT_ORDER,
  type TodoPageSize,
} from "../domain/todo.constants";
import type { TodoListSortBy } from "../domain/todo.types";
import {
  emptyTodoFormValues,
  todoToFormValues,
} from "../domain/todo-form.mapper";
import {
  normalizeTodoFormValues,
  validateTodoFormFields,
} from "../domain/todo-form.validation";
import type {
  FetchListOptions,
  TodoStore,
  TodoStoreDeps,
} from "./todo-store.types";

function createSearchDebouncer(
  onDebounced: (trimmed: string) => void,
  delayMs: number,
) {
  let timer: ReturnType<typeof setTimeout> | undefined;

  return (value: string) => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => onDebounced(value.trim()), delayMs);
  };
}

export function createTodoStore(deps: TodoStoreDeps) {
  let scheduleSearchUpdate: (value: string) => void;
  const isArchivedScope = deps.listScope === todoListScopeSchema.archived;
  const defaultListSort = isArchivedScope
    ? DEFAULT_ARCHIVE_LIST_SORT
    : DEFAULT_LIST_SORT;
  const enableStats = deps.enableStats ?? true;

  return create<TodoStore>()((set, get) => {
    scheduleSearchUpdate ??= createSearchDebouncer((trimmed) => {
      set({ debouncedSearch: trimmed });
      void get().fetchList();
    }, SEARCH_DEBOUNCE_MS);

    const fetchStats = async () => {
      const isInitial = get().stats === null;
      set({ statsLoading: isInitial, statsError: null });

      try {
        const snapshot = await deps.repository.stats();
        set({
          stats: snapshot.counts,
          statsTrends: snapshot.trends,
          statsLoading: false,
          statsError: null,
        });
      } catch (cause) {
        set({
          statsLoading: false,
          statsError:
            cause instanceof Error
              ? cause.message
              : "Unable to load statistics.",
        });
      }
    };

    const fetchList = async (options?: FetchListOptions) => {
      const {
        page,
        debouncedSearch,
        statusFilter,
        priorityFilter,
        priorityBandFilter,
        dueDateRangeFilter,
        overdueFilter,
        sortBy,
        sortOrder,
        pageSize,
      } = get();
      const isInitialLoad = get().items.length === 0;

      set({
        listFetching: true,
        listLoading: isInitialLoad,
        listError: null,
      });

      try {
        const query = {
          page,
          limit: pageSize,
          search: debouncedSearch || undefined,
          status: statusFilter ?? undefined,
          priority: priorityFilter ?? undefined,
          priorityBand: priorityBandFilter ?? undefined,
          dueFrom: dueDateRangeFilter?.from,
          dueTo: dueDateRangeFilter?.to,
          overdue: overdueFilter ? true : undefined,
          sortBy,
          sortOrder,
        };

        const result = isArchivedScope
          ? await deps.repository.listArchived(query)
          : await deps.repository.listActive(query);

        set({
          items: result.items,
          total: result.total,
          totalPages: Math.max(1, result.totalPages),
          listLoading: false,
          listFetching: false,
          listError: null,
        });
        if (enableStats && options?.refreshStats) {
          void fetchStats();
        }
      } catch (cause) {
        set({
          listLoading: false,
          listFetching: false,
          listError:
            cause instanceof Error ? cause.message : "Unable to load todos.",
        });
      }
    };

    const fetchStatsIfEnabled = async () => {
      if (!enableStats) {
        return;
      }
      await fetchStats();
    };

    return {
      listScope: deps.listScope,
      stats: null,
      statsTrends: null,
      statsError: null,
      statsLoading: false,
      fetchStats: fetchStatsIfEnabled,
      retryStats: fetchStatsIfEnabled,

      search: "",
      debouncedSearch: "",
      statusFilter: null,
      priorityFilter: null,
      priorityBandFilter: null,
      dueDateRangeFilter: null,
      overdueFilter: false,
      sortBy: defaultListSort.sortBy,
      sortOrder: defaultListSort.sortOrder,
      pageSize: DEFAULT_PAGE_SIZE,
      page: 1,
      items: [],
      total: 0,
      totalPages: 1,
      listLoading: false,
      listFetching: false,
      listError: null,

      setSearch: (value) => {
        set({ search: value, page: 1 });
        get().clearSelection();
        scheduleSearchUpdate(value);
      },

      setStatusFilter: (value) => {
        set({ statusFilter: value, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setPriorityFilter: (value) => {
        set({ priorityFilter: value, priorityBandFilter: null, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setPriorityBandFilter: (value) => {
        set({ priorityBandFilter: value, priorityFilter: null, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setDueDateRangeFilter: (value) => {
        set({ dueDateRangeFilter: value, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setOverdueFilter: (value) => {
        set({ overdueFilter: value, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      toggleOverdueFilter: () => {
        const next = !get().overdueFilter;
        set({ overdueFilter: next, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setListSort: (sortBy, sortOrder) => {
        const { listFetching } = get();
        if (listFetching) {
          return;
        }
        set({ sortBy, sortOrder, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      toggleListSort: (sortBy: TodoListSortBy) => {
        const { listFetching, sortBy: activeSortBy, sortOrder } = get();
        if (listFetching) {
          return;
        }

        const nextOrder =
          activeSortBy === sortBy
            ? sortOrder === "asc"
              ? "desc"
              : "asc"
            : TODO_COLUMN_DEFAULT_SORT_ORDER[sortBy];

        set({ sortBy, sortOrder: nextOrder, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      setPageSize: (pageSize: TodoPageSize) => {
        const { listFetching } = get();
        if (listFetching || get().pageSize === pageSize) {
          return;
        }
        set({ pageSize, page: 1 });
        get().clearSelection();
        void fetchList();
      },

      clearListFilters: () => {
        set({
          search: "",
          debouncedSearch: "",
          statusFilter: null,
          priorityFilter: null,
          priorityBandFilter: null,
          dueDateRangeFilter: null,
          overdueFilter: false,
          page: 1,
        });
        get().clearSelection();
        void fetchList();
      },

      setPage: (nextPage) => {
        const { totalPages, listFetching } = get();
        if (nextPage < 1 || nextPage > totalPages || listFetching) {
          return;
        }
        set({ page: nextPage });
        get().clearSelection();
        void fetchList();
      },

      hydrateListQuery: (input) => {
        const search = input.search ?? "";
        set({
          page: input.page,
          pageSize: input.limit as TodoPageSize,
          search,
          debouncedSearch: search.trim(),
          statusFilter: input.status ?? null,
          priorityFilter: input.priority ?? null,
          priorityBandFilter: input.priorityBand ?? null,
          dueDateRangeFilter:
            input.dueFrom && input.dueTo
              ? { from: input.dueFrom, to: input.dueTo }
              : null,
          overdueFilter: input.overdue ?? false,
          sortBy: input.sortBy,
          sortOrder: input.sortOrder,
        });
      },

      fetchList,
      retryList: fetchList,

      selectedIds: [],
      pendingDeleteIds: [],
      pendingRestoreIds: [],
      pendingBulkAction: null,

      toggleSelection: (id, checked) => {
        set((state) => ({
          selectedIds: checked
            ? [...new Set([...state.selectedIds, id])]
            : state.selectedIds.filter((item) => item !== id),
        }));
      },

      toggleAllOnPage: (checked) => {
        const visibleIds = get().items.map((todo) => todo.id);
        set({ selectedIds: checked ? visibleIds : [] });
      },

      clearSelection: () => set({ selectedIds: [] }),

      requestDelete: (ids) => set({ pendingDeleteIds: [...ids] }),

      dismissDeleteDialog: () => {
        if (!get().bulkLoading) {
          set({ pendingDeleteIds: [] });
        }
      },

      requestRestore: (ids) => set({ pendingRestoreIds: [...ids] }),

      dismissRestoreDialog: () => {
        if (!get().bulkLoading) {
          set({ pendingRestoreIds: [] });
        }
      },

      requestBulkAction: (action) => set({ pendingBulkAction: action }),

      dismissBulkDialog: () => {
        if (!get().bulkLoading) {
          set({ pendingBulkAction: null });
        }
      },

      confirmBulkAction: async () => {
        if (isArchivedScope) {
          return;
        }
        const action = get().pendingBulkAction;
        if (!action) {
          return;
        }

        const patch: UpdateTodoPayload =
          action.kind === "status"
            ? { status: action.status }
            : action.kind === "priority"
              ? { priority: action.priority }
              : { dueDate: action.dueDate };

        set({ pendingBulkAction: null });
        await get().bulkUpdateSelected(patch);
      },

      insightOpen: false,
      insightTodoId: null,
      insightTab: "info",

      openInsight: (todoId, tab = "info") => {
        set({
          insightOpen: true,
          insightTodoId: todoId,
          insightTab: tab,
        });
      },

      closeInsight: () => {
        set({
          insightOpen: false,
          insightTodoId: null,
        });
      },

      setInsightOpen: (open) => {
        if (open) {
          set({ insightOpen: true });
          return;
        }
        get().closeInsight();
      },

      setInsightTab: (tab) => {
        set({ insightTab: tab });
      },

      editorOpen: false,
      editing: null,
      formValues: emptyTodoFormValues(),
      formFieldErrors: {},
      formError: null,
      formSaving: false,

      openCreate: () => {
        set({
          editorOpen: true,
          editing: null,
          formValues: emptyTodoFormValues(),
          formFieldErrors: {},
          formError: null,
        });
      },

      openEdit: (todo) => {
        set({
          editorOpen: true,
          editing: todo,
          formValues: todoToFormValues(todo),
          formFieldErrors: {},
          formError: null,
        });
      },

      closeEditor: () => {
        set({
          editorOpen: false,
          editing: null,
          formFieldErrors: {},
          formError: null,
        });
      },

      setEditorOpen: (open) => {
        if (open) {
          set({ editorOpen: true });
          return;
        }
        get().closeEditor();
      },

      updateFormField: (field, value) => {
        set((state) => {
          const formFieldErrors = { ...state.formFieldErrors };
          if (field === "title") {
            delete formFieldErrors.title;
          } else if (field === "description") {
            delete formFieldErrors.description;
          }

          return {
            formValues: { ...state.formValues, [field]: value },
            formFieldErrors,
            ...(state.formError ? { formError: null } : {}),
          };
        });
      },

      submitForm: async () => {
        if (get().formSaving) {
          return;
        }

        const normalized = normalizeTodoFormValues(get().formValues);
        const formFieldErrors = validateTodoFormFields(normalized);

        if (Object.keys(formFieldErrors).length > 0) {
          set({ formFieldErrors, formError: null });
          return;
        }

        set({ formFieldErrors: {}, formError: null, formSaving: true });

        const editing = get().editing;

        try {
          await todoActionToast(
            (async () => {
              if (editing) {
                await deps.repository.update(editing.id, normalized);
              } else {
                await deps.repository.create(normalized);
                set({ formValues: emptyTodoFormValues() });
              }
              await fetchList({ refreshStats: true });
              get().closeEditor();
            })(),
            {
              loading: editing ? "Saving todo…" : "Creating todo…",
              success: editing ? "Todo saved" : "Todo created",
            },
          );
        } catch {
          // Error surfaced via toast.
        } finally {
          set({ formSaving: false });
        }
      },

      actionError: null,
      clearActionError: () => set({ actionError: null }),
      bulkLoading: false,
      rowActionLoading: false,

      changeStatus: async (id, status) => {
        await get().patchTodo(id, { status });
      },

      patchTodo: async (id, data) => {
        if (get().rowActionLoading || get().bulkLoading) {
          return;
        }

        const patch = pickDefinedUpdatePayload(data);
        if (Object.keys(patch).length === 0) {
          return;
        }

        let loadingLabel = "Updating task…";
        let successLabel = "Task updated";

        if (patch.status !== undefined) {
          loadingLabel = "Updating status…";
          successLabel = `Marked as ${STATUS_LABELS[patch.status]}`;
        } else if (patch.priority !== undefined) {
          loadingLabel = "Updating priority…";
          successLabel = `Priority → ${PRIORITY_LABELS[patch.priority]}`;
        } else if (patch.dueDate !== undefined) {
          loadingLabel = "Updating due date…";
          successLabel = patch.dueDate ? "Due date set" : "Due date cleared";
        }

        set({ rowActionLoading: true, actionError: null });

        try {
          await todoActionToast(
            (async () => {
              await deps.repository.update(id, patch);
              await fetchList({ refreshStats: true });
            })(),
            {
              loading: loadingLabel,
              success: successLabel,
            },
          );
        } catch {
          // Error surfaced via toast.
        } finally {
          set({ rowActionLoading: false });
        }
      },

      bulkUpdateSelected: async (data: UpdateTodoPayload) => {
        const { selectedIds, rowActionLoading, bulkLoading } = get();
        if (rowActionLoading || bulkLoading || selectedIds.length === 0) {
          return;
        }

        const patch = pickDefinedUpdatePayload(data);
        const patchKeys = Object.keys(patch);
        if (patchKeys.length === 0) {
          return;
        }

        const count = selectedIds.length;
        const loadingLabel =
          count === 1 ? "Updating task…" : `Updating ${count} tasks…`;

        let successLabel = (updated: number) =>
          updated === 1 ? "Task updated" : `Updated ${updated} tasks`;

        if (patch.status !== undefined) {
          const status = patch.status;
          successLabel = (updated) =>
            updated === 1
              ? `Marked as ${STATUS_LABELS[status]}`
              : `${updated} tasks → ${STATUS_LABELS[status]}`;
        } else if (patch.priority !== undefined) {
          const priority = patch.priority;
          successLabel = (updated) =>
            updated === 1
              ? `Priority → ${PRIORITY_LABELS[priority]}`
              : `${updated} tasks → ${PRIORITY_LABELS[priority]}`;
        } else if (patch.dueDate !== undefined) {
          successLabel = (updated) =>
            updated === 1
              ? patch.dueDate
                ? "Due date set"
                : "Due date cleared"
              : patch.dueDate
                ? `Due date set on ${updated} tasks`
                : `Cleared due date on ${updated} tasks`;
        }

        set({ bulkLoading: true, actionError: null });

        try {
          await todoActionToast(
            (async () => {
              const { failedIds } = await bulkUpdateTodos(
                deps.repository,
                selectedIds,
                patch,
              );
              set({ selectedIds: failedIds });
              if (failedIds.length > 0) {
                throw new Error(
                  `${failedIds.length} of ${count} task(s) could not be updated.`,
                );
              }
              await fetchList({ refreshStats: true });
              get().clearSelection();
              return count;
            })(),
            {
              loading: loadingLabel,
              success: successLabel,
            },
          );
        } catch {
          await fetchList({ refreshStats: true });
        } finally {
          set({ bulkLoading: false });
        }
      },

      confirmDelete: async () => {
        const { pendingDeleteIds, bulkLoading, items, page } = get();
        if (bulkLoading || pendingDeleteIds.length === 0) {
          return;
        }

        const ids = [...pendingDeleteIds];
        const runBulk = isArchivedScope
          ? bulkPermanentDeleteTodos
          : bulkArchiveTodos;
        set({ bulkLoading: true, actionError: null });

        try {
          await todoActionToast(
            (async () => {
              const { failedIds } = await runBulk(deps.repository, ids);
              const successfulIds = ids.filter((id) => !failedIds.includes(id));

              set((state) => ({
                selectedIds: state.selectedIds.filter(
                  (id) => !successfulIds.includes(id),
                ),
                pendingDeleteIds: failedIds,
              }));

              if (failedIds.length > 0) {
                throw new Error(
                  `${failedIds.length} of ${ids.length} task(s) could not be ${isArchivedScope ? "permanently deleted" : "archived"}.`,
                );
              }

              await fetchList({ refreshStats: true });

              if (page > 1 && items.length <= successfulIds.length) {
                set({ page: Math.max(1, page - 1) });
                await fetchList({ refreshStats: true });
              }

              return successfulIds.length;
            })(),
            {
              loading: isArchivedScope
                ? ids.length === 1
                  ? "Deleting permanently…"
                  : `Deleting ${ids.length} todos permanently…`
                : ids.length === 1
                  ? "Archiving todo…"
                  : `Archiving ${ids.length} todos…`,
              success: (count) => {
                if (isArchivedScope) {
                  return count === 1
                    ? "Todo permanently deleted"
                    : `Permanently deleted ${count} todos`;
                }
                return count === 1
                  ? "Todo archived"
                  : `Archived ${count} todos`;
              },
            },
          );
        } catch {
          await fetchList({ refreshStats: true });
        } finally {
          set({ bulkLoading: false, pendingDeleteIds: [] });
        }
      },

      confirmRestore: async () => {
        if (!isArchivedScope) {
          return;
        }
        const { pendingRestoreIds, bulkLoading, items, page } = get();
        if (bulkLoading || pendingRestoreIds.length === 0) {
          return;
        }

        const ids = [...pendingRestoreIds];
        set({ bulkLoading: true, actionError: null });

        try {
          await todoActionToast(
            (async () => {
              const { failedIds } = await bulkRestoreTodos(
                deps.repository,
                ids,
              );
              const successfulIds = ids.filter((id) => !failedIds.includes(id));

              set((state) => ({
                selectedIds: state.selectedIds.filter(
                  (id) => !successfulIds.includes(id),
                ),
                pendingRestoreIds: failedIds,
              }));

              if (failedIds.length > 0) {
                throw new Error(
                  `${failedIds.length} of ${ids.length} task(s) could not be restored.`,
                );
              }

              await fetchList();

              if (page > 1 && items.length <= successfulIds.length) {
                set({ page: Math.max(1, page - 1) });
                await fetchList();
              }

              return successfulIds.length;
            })(),
            {
              loading:
                ids.length === 1
                  ? "Restoring todo…"
                  : `Restoring ${ids.length} todos…`,
              success: (count) =>
                count === 1 ? "Todo restored" : `Restored ${count} todos`,
            },
          );
        } catch {
          await fetchList();
        } finally {
          set({ bulkLoading: false, pendingRestoreIds: [] });
        }
      },
    };
  });
}
