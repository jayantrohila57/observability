import { todoRouter } from "@/modules/todo/todo.router";

export const appRouter = {
  todo: todoRouter,
};

export type AppRouter = typeof appRouter;
