"use client";

import { HouseIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getAppRouteBreadcrumb } from "@/lib/app-routes";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb";
import { Separator } from "../ui/separator";
import { SidebarTrigger } from "../ui/sidebar";
import { ThemeToggle } from "./theme-toggle";

const APP_HOME_HREF = "/";

export function AppSidebarHeader() {
  const pathname = usePathname();
  const pageLabel = getAppRouteBreadcrumb(pathname);
  const isHome = pathname === APP_HOME_HREF;

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-border border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-4 px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="m-auto data-[orientation=vertical]:h-4"
        />
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              {isHome ? (
                <BreadcrumbPage className="inline-flex items-center gap-1.5">
                  <HouseIcon aria-hidden className="size-4" />
                  Home
                </BreadcrumbPage>
              ) : (
                <BreadcrumbLink
                  aria-label="Home"
                  className="inline-flex items-center"
                  render={<Link href={APP_HOME_HREF} />}
                >
                  <HouseIcon aria-hidden className="size-4" />
                </BreadcrumbLink>
              )}
            </BreadcrumbItem>
            {!isHome ? (
              <>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>{pageLabel}</BreadcrumbPage>
                </BreadcrumbItem>
              </>
            ) : null}
          </BreadcrumbList>
        </Breadcrumb>
      </div>
      <div className="flex items-center gap-2 px-4">
        <ThemeToggle />
      </div>
    </header>
  );
}
