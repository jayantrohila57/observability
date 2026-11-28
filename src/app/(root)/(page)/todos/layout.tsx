import { TodosPageLayout } from "@/components/layout/todos-page-layout";
import { todosPageMetadata } from "@/lib/site-metadata";

export const metadata = todosPageMetadata;

export default function TodosChromeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <TodosPageLayout>{children}</TodosPageLayout>;
}
