import { Skeleton } from "@/components/ui/skeleton";

export function TodoToolbarSkeleton() {
  return (
    <div aria-hidden className="flex w-full min-w-0 items-center gap-3">
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <Skeleton className="h-8 max-w-sm min-w-[12rem] flex-1 rounded-lg" />
        <Skeleton className="h-8 w-[9.25rem] rounded-lg" />
        <Skeleton className="h-8 w-[9.25rem] rounded-lg" />
        <Skeleton className="h-8 w-[10.25rem] rounded-lg" />
      </div>
      <Skeleton className="ms-auto h-8 w-[7.25rem] shrink-0 rounded-md" />
    </div>
  );
}
