import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not configured");
}

export const db = drizzle({
  connection: {
    connectionString: process.env.DATABASE_URL,
  },
  schema,
});
