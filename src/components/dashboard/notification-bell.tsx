import { Bell, BellOff } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { withCurrentTenant } from "@/lib/db/tenant";

async function getUnreadNotifications() {
  return withCurrentTenant((tx, clinicId) =>
    tx.notification.findMany({
      where: { clinicId, isRead: false },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  );
}

export async function NotificationBell() {
  const notifications = await getUnreadNotifications();
  const unreadCount = notifications.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <span className="bg-destructive absolute top-1.5 right-1.5 flex size-2 rounded-full" />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-2 py-8 text-center">
            <BellOff className="text-muted-foreground size-5" />
            <p className="text-muted-foreground text-sm">You&apos;re all caught up.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-1 p-1">
            {notifications.map((n) => (
              <div key={n.id} className="hover:bg-accent rounded-md px-2 py-1.5 text-sm">
                <p className="text-foreground font-medium">{n.title}</p>
                <p className="text-muted-foreground text-xs">{n.body}</p>
              </div>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
