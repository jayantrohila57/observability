import { activityRouter } from "@/modules/activity/activity.router";
import { todoRouter } from "@/modules/todo/todo.router";

export const appRouter = {
  activity: activityRouter,
  todo: todoRouter,
};

export type AppRouter = typeof appRouter;
