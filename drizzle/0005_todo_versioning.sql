CREATE TABLE "todo_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"todo_id" uuid NOT NULL,
	"version" integer NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"status" "todo_status" NOT NULL,
	"priority" "todo_priority" NOT NULL,
	"due_date" date,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "todo_activity_events" ADD COLUMN "todo_version" integer;--> statement-breakpoint
ALTER TABLE "todos" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
CREATE INDEX "todo_versions_todo_id_idx" ON "todo_versions" USING btree ("todo_id");--> statement-breakpoint
CREATE UNIQUE INDEX "todo_versions_todo_id_version_uidx" ON "todo_versions" USING btree ("todo_id","version");