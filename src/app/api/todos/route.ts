import { db } from "@/db";
import { todos } from "@/db/schema";

export async function GET() {
  const result = await db.select().from(todos);

  return Response.json(result);
}
