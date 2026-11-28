const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });

function toRelative(msAgo: number): string {
  const minutes = Math.round(msAgo / 60_000);
  if (Math.abs(minutes) < 60) {
    return rtf.format(-minutes, "minute");
  }
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) {
    return rtf.format(-hours, "hour");
  }
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) {
    return rtf.format(-days, "day");
  }
  const weeks = Math.round(days / 7);
  return rtf.format(-weeks, "week");
}

export function formatActivityTimestamp(iso: Date | string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const msAgo = Date.now() - date.getTime();
  if (msAgo < 45_000) {
    return "Just now";
  }
  if (msAgo < 86_400_000 * 14) {
    return toRelative(msAgo);
  }
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/** Clock time in the activity row header (month is in the accordion). */
export function formatActivityRowClock(iso: Date | string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return date.toLocaleString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Footer metadata row (version-history style). */
export function formatActivityRowFooter(iso: Date | string): string {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  const day = date.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  const time = formatActivityRowClock(iso);
  return `${day} · ${time}`;
}

/** Day + time — used where a compact stacked stamp is needed (e.g. skeletons). */
export function formatActivityRowTime(iso: Date | string): {
  day: string;
  time: string;
} {
  const date = typeof iso === "string" ? new Date(iso) : iso;
  return {
    day: date.toLocaleString(undefined, { day: "numeric" }),
    time: date.toLocaleString(undefined, {
      hour: "numeric",
      minute: "2-digit",
    }),
  };
}
