"use client";

import { PlusIcon, SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import {
  selectActionsDisabled,
  selectListIsPending,
} from "../state/todo.selectors";
import { useTodoStore } from "../state/use-todo-store";
import { TodoToolbarDueFilter } from "./components/todo-toolbar-due-filter";
import { TodoToolbarFilters } from "./components/todo-toolbar-filters";
import { TodoToolbarSkeleton } from "./components/todo-toolbar-skeleton";
import { TODO_TOOLBAR_CONTROL_SURFACE_CLASS } from "./constants/toolbar";
export function TodoToolbar() {
  const search = useTodoStore((state) => state.search);
  const statusFilter = useTodoStore((state) => state.statusFilter);
  const priorityFilter = useTodoStore((state) => state.priorityFilter);
  const dueDateRangeFilter = useTodoStore((state) => state.dueDateRangeFilter);
  const setSearch = useTodoStore((state) => state.setSearch);
  const setStatusFilter = useTodoStore((state) => state.setStatusFilter);
  const setPriorityFilter = useTodoStore((state) => state.setPriorityFilter);
  const setDueDateRangeFilter = useTodoStore(
    (state) => state.setDueDateRangeFilter,
  );
  const openCreate = useTodoStore((state) => state.openCreate);
  const actionsDisabled = useTodoStore(selectActionsDisabled);
  const isPending = useTodoStore(selectListIsPending);

  if (isPending) {
    return <TodoToolbarSkeleton />;
  }

  return (
    <div
      aria-label="Todo filters and bulk actions"
      className="flex w-full min-w-0 items-center gap-3"
      role="toolbar"
    >
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <InputGroup
          className={cn(
            TODO_TOOLBAR_CONTROL_SURFACE_CLASS,
            "max-w-sm min-w-[12rem] flex-1 items-center overflow-visible",
          )}
        >
          <InputGroupAddon
            align="inline-start"
            className="h-full shrink-0 ps-2.5 pe-1"
          >
            <InputGroupText className="text-muted-foreground [&_svg]:mx-0 [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:opacity-80">
              <SearchIcon aria-hidden />
            </InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            aria-label="Search todos"
            className="h-full min-h-0 px-2"
            disabled={actionsDisabled}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search todos..."
            size="sm"
            type="search"
            value={search}
          />
        </InputGroup>
        <TodoToolbarFilters
          disabled={actionsDisabled}
          onPriorityChange={setPriorityFilter}
          onStatusChange={setStatusFilter}
          priorityFilter={priorityFilter}
          statusFilter={statusFilter}
        />
        <TodoToolbarDueFilter
          disabled={actionsDisabled}
          dueDateRangeFilter={dueDateRangeFilter}
          onDueDateRangeChange={setDueDateRangeFilter}
        />
      </div>
      <div className="ms-auto flex shrink-0 items-center gap-2">
        <Button disabled={actionsDisabled} onClick={openCreate} size="sm">
          <PlusIcon aria-hidden className="size-4 shrink-0" /> Create Todo
        </Button>
      </div>
    </div>
  );
}
