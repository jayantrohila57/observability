CREATE TYPE "public"."todo_activity_kind" AS ENUM('created', 'updated', 'archived', 'restored', 'deleted');--> statement-breakpoint
CREATE TABLE "todo_activity_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "todo_activity_kind" NOT NULL,
	"todo_id" uuid NOT NULL,
	"todo_title" text NOT NULL,
	"detail" jsonb,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "todo_activity_events_occurred_at_idx" ON "todo_activity_events" USING btree ("occurred_at");--> statement-breakpoint
CREATE INDEX "todo_activity_events_todo_id_idx" ON "todo_activity_events" USING btree ("todo_id");