/** Public site identity and URLs for metadata, sitemap, and Open Graph. */
export const siteConfig = {
  name: "Observability Todo",
  shortName: "Todos",
  tagline: "Task management with full-stack observability",
  description:
    "Manage todos with filters, KPI stats, bulk actions, and URL-synced views—built as a reference app for metrics, logs, and traces.",
  locale: "en_IN",
  creator: "Observability",
  keywords: [
    "todo",
    "task management",
    "observability",
    "OpenTelemetry",
    "metrics",
    "dashboard",
  ],
} as const;

/** Canonical origin for metadataBase, sitemap, and robots (no trailing slash). */
export function getSiteUrl(): string {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) {
    return `https://${vercel.replace(/\/$/, "")}`;
  }
  return "http://localhost:3000";
}
