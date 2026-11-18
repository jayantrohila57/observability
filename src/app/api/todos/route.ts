import { connection } from "next/server";

import { getDb } from "@/db";
import { todos } from "@/db/schema";

export async function GET() {
  await connection();

  const result = await getDb().select().from(todos);

  return Response.json(result);
}
