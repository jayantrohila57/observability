import { Layers2Icon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeaderIconShell } from "./page-header-icon-shell";
import { PageLayout } from "./page-layout";

type PageChromeLayoutProps = {
  action?: ReactNode;
  children: ReactNode;
  description: string;
  /** Shown inside the double-frame icon; defaults to `Layers2Icon`. */
  icon?: LucideIcon;
  title: string;
};

export function PageChromeLayout({
  action,
  children,
  description,
  icon: Icon = Layers2Icon,
  title,
}: PageChromeLayoutProps) {
  return (
    <PageLayout
      action={action}
      heading={
        <div className="flex min-w-0 items-center gap-3">
          <PageHeaderIconShell>
            <Icon
              aria-hidden
              className="size-5 text-foreground"
              strokeWidth={1.75}
            />
          </PageHeaderIconShell>
          <div className="min-w-0 space-y-1">
            <h1 className="font-semibold text-2xl tracking-tight">{title}</h1>
            <p className="text-muted-foreground text-sm">{description}</p>
          </div>
        </div>
      }
    >
      {children}
    </PageLayout>
  );
}
