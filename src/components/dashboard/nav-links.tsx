"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@prisma/client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { visibleNavItems } from "@/config/site";

export function NavLinks({ role, onNavigate }: { role: Role; onNavigate?: () => void }) {
  const pathname = usePathname();
  // Resolved here, client-side, on purpose: dashboardNavItems' icon
  // fields are live lucide-react component references, and those can't
  // cross the Server->Client Component boundary as props (Next.js can
  // only serialize plain data across that boundary). config/site.ts has
  // no server-only dependencies, so importing it directly here — rather
  // than receiving a pre-built NavItem[] from a server-rendered parent —
  // sidesteps the problem entirely instead of working around it.
  const items = visibleNavItems(role);

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((item) => {
        const isActive =
          item.href === "/dashboard" ? pathname === item.href : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.comingSoon ? "#" : item.href}
            onClick={(e) => {
              if (item.comingSoon) e.preventDefault();
              onNavigate?.();
            }}
            aria-disabled={item.comingSoon}
            className={cn(
              "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
              isActive
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              item.comingSoon && "cursor-default opacity-60 hover:bg-transparent",
            )}
          >
            <item.icon className="size-4 shrink-0" />
            <span className="flex-1">{item.title}</span>
            {item.comingSoon && (
              <Badge variant="outline" className="text-muted-foreground text-[10px]">
                Soon
              </Badge>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
