import { client } from "@/orpc/client";

import type { TodoRepository } from "../ports/todo.repository";

export const orpcTodoRepositoryActive: TodoRepository = {
  listActive: (query) => client.todo.list(query),
  listArchived: (query) => client.todo.listArchived(query),
  stats: () => client.todo.stats({}),
  create: (input) => client.todo.create(input),
  update: (id, data) => client.todo.update({ id, data }),
  archive: (id) => client.todo.archive({ id }).then(() => undefined),
  restore: (id) => client.todo.restore({ id }).then(() => undefined),
  permanentDelete: (id) =>
    client.todo.permanentDelete({ id }).then(() => undefined),
};

export const orpcTodoRepositoryArchived: TodoRepository = {
  ...orpcTodoRepositoryActive,
  stats: () => client.todo.statsArchived({}),
};

/** Default repository for active todo flows. */
export const orpcTodoRepository = orpcTodoRepositoryActive;
