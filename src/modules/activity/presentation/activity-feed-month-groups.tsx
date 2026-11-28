"use client";

import { CalendarIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  Accordion,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Timeline } from "@/components/ui/timeline";
import type { TodoActivityEvent } from "@/db/schema";
import { formatIntegerCount } from "@/lib/format-count";

import { groupActivityEventsByMonth } from "../domain/group-activity-by-month";
import { ActivityFeedRow } from "./activity-feed-row";

type ActivityFeedMonthGroupsProps = {
  items: TodoActivityEvent[];
};

export function ActivityFeedMonthGroups({
  items,
}: ActivityFeedMonthGroupsProps) {
  const groups = useMemo(() => groupActivityEventsByMonth(items), [items]);
  const monthKeys = useMemo(
    () => groups.map((group) => group.monthKey),
    [groups],
  );

  const [openMonths, setOpenMonths] = useState<string[]>([]);

  useEffect(() => {
    setOpenMonths((prev) => {
      const kept = prev.filter((key) => monthKeys.includes(key));
      if (kept.length > 0) {
        return kept;
      }
      return monthKeys.slice(0, 3);
    });
  }, [monthKeys]);

  if (groups.length === 0) {
    return null;
  }

  return (
    <Accordion
      className="w-full"
      multiple
      onValueChange={(value) => {
        setOpenMonths(Array.isArray(value) ? value : value ? [value] : []);
      }}
      value={openMonths}
    >
      {groups.map((group) => (
        <AccordionItem
          className="border-border/70"
          key={group.monthKey}
          value={group.monthKey}
        >
          <AccordionTrigger className="px-4 py-2.5 text-sm hover:no-underline">
            <span className="flex min-w-0 flex-1 items-center gap-2 pr-2">
              <CalendarIcon
                aria-hidden
                className="size-4 shrink-0 text-muted-foreground opacity-80"
              />
              <span className="min-w-0 truncate font-semibold text-foreground">
                {group.label}
              </span>
              <Badge
                className="shrink-0 tabular-nums"
                size="sm"
                variant="secondary"
              >
                {formatIntegerCount(group.items.length)}
              </Badge>
              <span className="sr-only">
                {group.items.length === 1 ? "event" : "events"}
              </span>
            </span>
          </AccordionTrigger>
          <AccordionPanel className="px-0 pb-1">
            <Timeline className="border-border/70 border-t px-4 pt-1.5">
              {group.items.map((item) => (
                <ActivityFeedRow event={item} key={item.id} />
              ))}
            </Timeline>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
