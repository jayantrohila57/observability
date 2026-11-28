import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  ListTodoIcon,
  PlusIcon,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { homeWorkspaceNavItems } from "@/lib/app-routes";

export function HomeWelcome() {
  return (
    <div className="flex min-h-0 w-full flex-1 flex-col justify-center py-6 md:py-10">
      <div className="mx-auto w-full max-w-3xl space-y-10 px-1 sm:max-w-4xl">
        <section className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <div className="flex size-14 items-center justify-center rounded-2xl border border-border/80 bg-card shadow-sm/10">
            <ListTodoIcon aria-hidden className="size-7 text-foreground" />
          </div>
          <div className="max-w-xl space-y-3">
            <h1 className="font-semibold text-3xl tracking-tight sm:text-4xl">
              Make today count.
            </h1>
            <p className="text-base text-muted-foreground sm:text-lg">
              Organize your work, stay focused, and get things done.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button
              className="w-full sm:w-auto"
              render={<Link href="/todos" />}
            >
              <PlusIcon aria-hidden className="size-4" />
              Create a todo
            </Button>
            <Button
              className="w-full sm:w-auto"
              render={<Link href="/todos" />}
              variant="outline"
            >
              View todos
              <ArrowRightIcon aria-hidden className="size-4" />
            </Button>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="font-medium text-muted-foreground text-xs tracking-wider uppercase">
            Your workspace
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {homeWorkspaceNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  className="group flex min-h-28 flex-col justify-between rounded-xl border border-border/80 bg-card/50 p-5 text-start transition-colors hover:bg-card hover:border-border"
                  href={item.href}
                >
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-background">
                      <Icon aria-hidden className="size-5 opacity-90" />
                    </span>
                    <ArrowUpRightIcon
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </span>
                  <span className="space-y-1">
                    <span className="block font-semibold text-base">
                      {item.label}
                    </span>
                    <span className="block text-muted-foreground text-sm leading-snug">
                      {item.summary}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
