import type { LoggerContext } from "@orpc/pino";
import { os } from "@orpc/server";

export const publicProcedure = os.$context<LoggerContext>();
