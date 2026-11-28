import { ActivityPageLayout } from "@/components/layout/activity-page-layout";
import { activityPageMetadata } from "@/lib/site-metadata";

export const metadata = activityPageMetadata;

export default function ActivityChromeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ActivityPageLayout>{children}</ActivityPageLayout>;
}
