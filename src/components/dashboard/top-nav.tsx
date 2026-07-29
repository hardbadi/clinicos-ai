import { Suspense } from "react";
import type { Role } from "@prisma/client";

import { MobileSidebar } from "@/components/dashboard/mobile-sidebar";
import { Breadcrumbs } from "@/components/dashboard/breadcrumbs";
import { SearchCommand } from "@/components/dashboard/search-command";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { NotificationBell } from "@/components/dashboard/notification-bell";
import { UserMenu } from "@/components/dashboard/user-menu";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { Skeleton } from "@/components/ui/skeleton";

export function TopNav({ role }: { role: Role }) {
  return (
    <header className="border-border bg-background flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <MobileSidebar role={role} />
      <div className="hidden md:block">
        <Breadcrumbs />
      </div>
      <div className="flex-1 md:max-w-xs">
        <SearchCommand role={role} />
      </div>
      <div className="flex items-center gap-1.5">
        <QuickActions />
        <Suspense fallback={<Skeleton className="size-9 rounded-md" />}>
          <NotificationBell />
        </Suspense>
        <ThemeToggle />
        <Suspense fallback={<Skeleton className="size-8 rounded-full" />}>
          <UserMenu />
        </Suspense>
      </div>
    </header>
  );
}
