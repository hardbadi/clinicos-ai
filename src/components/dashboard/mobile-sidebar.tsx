"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, Stethoscope } from "lucide-react";
import type { Role } from "@prisma/client";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { OrgSwitcher } from "@/components/dashboard/org-switcher";
import { NavLinks } from "@/components/dashboard/nav-links";

export function MobileSidebar({ role }: { role: Role }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open navigation">
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col gap-0 p-0">
        <SheetHeader className="border-border border-b px-4 py-3">
          <SheetTitle asChild>
            <Link
              href="/dashboard"
              onClick={() => setOpen(false)}
              className="font-display flex items-center gap-2 text-base font-semibold"
            >
              <Stethoscope className="text-primary size-5" />
              ClinicOS AI
            </Link>
          </SheetTitle>
        </SheetHeader>
        <div className="border-border border-b p-3">
          <OrgSwitcher />
        </div>
        <div className="flex-1 overflow-y-auto p-3">
          <NavLinks role={role} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
