import { client } from "@/orpc/client";

import type { TodoRepository } from "../ports/todo.repository";

export const orpcTodoRepository: TodoRepository = {
  list: (query) => client.todo.list(query),
  stats: () => client.todo.stats({}),
  create: (input) => client.todo.create(input),
  update: (id, data) => client.todo.update({ id, data }),
  delete: (id) => client.todo.delete({ id }).then(() => undefined),
};
