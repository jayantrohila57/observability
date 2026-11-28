import type { ReactNode } from "react";

import { activityPageChrome } from "@/lib/site-metadata";

import { PageChromeLayout } from "./page-chrome-layout";

type ActivityPageLayoutProps = {
  children: ReactNode;
};

export function ActivityPageLayout({ children }: ActivityPageLayoutProps) {
  return (
    <PageChromeLayout
      description={activityPageChrome.description}
      title={activityPageChrome.title}
    >
      {children}
    </PageChromeLayout>
  );
}
