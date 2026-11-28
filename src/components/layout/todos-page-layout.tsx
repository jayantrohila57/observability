import type { ReactNode } from "react";

import { TodosPageChrome } from "./todos-page-chrome";

type TodosPageLayoutProps = {
  children: ReactNode;
};

export function TodosPageLayout({ children }: TodosPageLayoutProps) {
  return <TodosPageChrome>{children}</TodosPageChrome>;
}
