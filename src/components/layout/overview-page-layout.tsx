import type { ReactNode } from "react";

import { overviewPageChrome } from "@/lib/site-metadata";

import { PageChromeLayout } from "./page-chrome-layout";

type OverviewPageLayoutProps = {
  children: ReactNode;
};

export function OverviewPageLayout({ children }: OverviewPageLayoutProps) {
  return (
    <PageChromeLayout
      description={overviewPageChrome.description}
      title={overviewPageChrome.title}
    >
      {children}
    </PageChromeLayout>
  );
}
