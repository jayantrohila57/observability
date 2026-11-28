import type { Metadata } from "next";

import { getSiteUrl, siteConfig } from "./site-config";

const siteUrl = getSiteUrl();

export const rootMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s · ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  keywords: [...siteConfig.keywords],
  creator: siteConfig.creator,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteUrl,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
  category: "productivity",
};

/** In-app page chrome (title + subtitle); SEO copy lives on the matching `*PageMetadata`. */
export const homePageChrome = {
  title: "Home",
  description: "Welcome to your workspace",
} as const;

export const overviewPageChrome = {
  title: "Overview",
  description: "High-level activity and health at a glance",
} as const;

export const todosPageChrome = {
  title: "Todos",
  description: "Manage your todos",
} as const;

export const archivePageChrome = {
  title: "Archive",
  description: "Completed and archived todos",
} as const;

export const activityPageChrome = {
  title: "Activity",
  description: "Recent changes and events across your workspace",
} as const;

function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = new URL(path, siteUrl).toString();
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: `${title} · ${siteConfig.name}`,
      description,
      url,
    },
    twitter: {
      title: `${title} · ${siteConfig.name}`,
      description,
    },
  };
}

export const homePageMetadata: Metadata = pageMetadata({
  title: homePageChrome.title,
  description:
    "Landing hub for overview, todos, activity, and archive in your workspace.",
  path: "/",
});

export const overviewPageMetadata: Metadata = pageMetadata({
  title: overviewPageChrome.title,
  description:
    "Dashboard-style summary of todo workload, trends, and system status.",
  path: "/overview",
});

export const archivePageMetadata: Metadata = pageMetadata({
  title: archivePageChrome.title,
  description:
    "Browse completed and archived todos removed from the active list.",
  path: "/archive",
});

export const activityPageMetadata: Metadata = pageMetadata({
  title: activityPageChrome.title,
  description:
    "Timeline of todo creates, updates, status changes, and bulk actions.",
  path: "/activity",
});

export const todosPageMetadata: Metadata = pageMetadata({
  title: todosPageChrome.title,
  description:
    "Search, filter, sort, and bulk-edit todos. KPI sparklines and list state sync to the URL for shareable views.",
  path: "/todos",
});
