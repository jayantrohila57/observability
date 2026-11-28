export const SIDEBAR_STATE_COOKIE = "sidebar_state";

/** Cookie value is `"true"` | `"false"` from `SidebarProvider`. */
export function parseSidebarOpenCookie(value: string | undefined): boolean {
  if (value === undefined) {
    return true;
  }
  return value === "true";
}

export function readSidebarOpenFromDocument(): boolean | undefined {
  if (typeof document === "undefined") {
    return undefined;
  }

  const entry = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${SIDEBAR_STATE_COOKIE}=`));

  if (!entry) {
    return undefined;
  }

  const value = entry.slice(SIDEBAR_STATE_COOKIE.length + 1);
  return parseSidebarOpenCookie(value);
}
