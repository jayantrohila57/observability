ALTER TYPE "todo_status" ADD VALUE IF NOT EXISTS 'backlog' BEFORE 'todo';--> statement-breakpoint
ALTER TYPE "todo_status" ADD VALUE IF NOT EXISTS 'on_hold' AFTER 'in_progress';--> statement-breakpoint
ALTER TYPE "todo_status" ADD VALUE IF NOT EXISTS 'blocked' AFTER 'on_hold';--> statement-breakpoint
ALTER TYPE "todo_status" ADD VALUE IF NOT EXISTS 'cancelled' AFTER 'done';--> statement-breakpoint
ALTER TYPE "todo_priority" ADD VALUE IF NOT EXISTS 'none' BEFORE 'low';--> statement-breakpoint
ALTER TYPE "todo_priority" ADD VALUE IF NOT EXISTS 'urgent' AFTER 'high';