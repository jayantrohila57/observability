import type { ReactNode } from "react";

import { archivePageChrome } from "@/lib/site-metadata";

import { PageChromeLayout } from "./page-chrome-layout";

type ArchivePageLayoutProps = {
  children: ReactNode;
};

export function ArchivePageLayout({ children }: ArchivePageLayoutProps) {
  return (
    <PageChromeLayout
      description={archivePageChrome.description}
      title={archivePageChrome.title}
    >
      {children}
    </PageChromeLayout>
  );
}
