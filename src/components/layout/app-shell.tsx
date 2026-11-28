"use client";

import type { ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";

import { AppSidebar } from "./app-sidebar";
import { AppSidebarHeader } from "./app-sidebar-header";
import { AppSidebarMain } from "./app-sidebar-main";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <TooltipProvider delay={0}>
      <SidebarProvider className="h-svh max-h-svh overflow-hidden">
        <AppSidebar />
        <SidebarInset className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <AppSidebarHeader />
          <AppSidebarMain>{children}</AppSidebarMain>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
