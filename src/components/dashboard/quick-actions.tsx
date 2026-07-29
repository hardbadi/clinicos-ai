import { Plus, UserPlus, CalendarPlus, FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const actions = [
  { label: "New patient", icon: UserPlus, availableFrom: "Phase 3" },
  { label: "New appointment", icon: CalendarPlus, availableFrom: "Phase 4" },
  { label: "New invoice", icon: FileText, availableFrom: "Phase 6" },
];

export function QuickActions() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="gap-1.5">
          <Plus className="size-4" />
          <span className="hidden sm:inline">Quick add</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>Create</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {actions.map((action) => (
          <DropdownMenuItem key={action.label} disabled className="justify-between opacity-60">
            <span className="flex items-center gap-2">
              <action.icon className="size-4" />
              {action.label}
            </span>
            <span className="text-muted-foreground text-xs">{action.availableFrom}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
