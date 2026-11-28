import type { ReactNode } from "react";

import {
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Frame, FramePanel } from "@/components/ui/frame";

export default function PageHeader({
  title,
  description,
  action,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Frame className="flex h-full min-h-0 w-full flex-1 flex-col">
      <FramePanel className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
        <CardHeader className="shrink-0 border-b p-4">
          <CardTitle>{title}</CardTitle>
          {description ? (
            <CardDescription>{description}</CardDescription>
          ) : null}
          {action ? <CardAction>{action}</CardAction> : null}
        </CardHeader>
        <CardContent className="flex min-h-0 flex-1 flex-col p-2">
          {children}
        </CardContent>
      </FramePanel>
    </Frame>
  );
}
