import Link from "next/link";
import { Stethoscope } from "lucide-react";
import type { Role } from "@prisma/client";

import { OrgSwitcher } from "@/components/dashboard/org-switcher";
import { NavLinks } from "@/components/dashboard/nav-links";

export function Sidebar({ role }: { role: Role }) {
  return (
    <aside className="border-sidebar-border bg-sidebar hidden w-64 shrink-0 flex-col border-r md:flex">
      <div className="border-sidebar-border flex h-14 items-center gap-2 border-b px-4">
        <Link
          href="/dashboard"
          className="font-display text-sidebar-foreground flex items-center gap-2 text-base font-semibold"
        >
          <Stethoscope className="text-primary size-5" />
          ClinicOS AI
        </Link>
      </div>
      <div className="border-sidebar-border border-b p-3">
        <OrgSwitcher />
      </div>
      <div className="flex-1 overflow-y-auto p-3">
        <NavLinks role={role} />
      </div>
    </aside>
  );
}
