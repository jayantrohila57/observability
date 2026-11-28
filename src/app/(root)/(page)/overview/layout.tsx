import { OverviewPageLayout } from "@/components/layout/overview-page-layout";
import { overviewPageMetadata } from "@/lib/site-metadata";

export const metadata = overviewPageMetadata;

export default function OverviewChromeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <OverviewPageLayout>{children}</OverviewPageLayout>;
}
