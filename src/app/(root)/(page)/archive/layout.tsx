import { ArchivePageLayout } from "@/components/layout/archive-page-layout";
import { archivePageMetadata } from "@/lib/site-metadata";

export const metadata = archivePageMetadata;

export default function ArchiveChromeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ArchivePageLayout>{children}</ArchivePageLayout>;
}
