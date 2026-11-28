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

export const todosPageMetadata: Metadata = {
  title: "Todos",
  description:
    "Search, filter, sort, and bulk-edit todos. KPI sparklines and list state sync to the URL for shareable views.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: `Todos · ${siteConfig.name}`,
    description:
      "Search, filter, sort, and bulk-edit todos with live stats and URL-synced list views.",
    url: siteUrl,
  },
  twitter: {
    title: `Todos · ${siteConfig.name}`,
    description:
      "Search, filter, sort, and bulk-edit todos with live stats and URL-synced list views.",
  },
};
