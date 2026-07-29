import type { Role } from "@prisma/client";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Receipt,
  MessageSquareText,
  BarChart3,
  Settings,
} from "lucide-react";

import { PERMISSIONS, hasPermission, type Permission } from "@/lib/auth/roles";

export const siteConfig = {
  name: "ClinicOS AI",
  tagline: "The AI Operating System for Modern Clinics & Dental Practices",
  description:
    "Patient records, appointments, and an AI receptionist that answers WhatsApp and books visits — built for clinics and dental practices that are done running on paper and group chats.",
  url: "https://clinicos.ai",
};

export interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  /** If set, only roles with at least one of these permissions see this item. Omit for "every signed-in staff member". */
  requires?: Permission[];
  /** Shown in Phase 2 as a locked/preview item — the route doesn't exist yet, but the shell should look complete. */
  comingSoon?: boolean;
}

export const dashboardNavItems: NavItem[] = [
  { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
  {
    title: "Patients",
    href: "/dashboard/patients",
    icon: Users,
    requires: [PERMISSIONS.VIEW_PATIENTS],
  },
  {
    title: "Appointments",
    href: "/dashboard/appointments",
    icon: CalendarDays,
    requires: [PERMISSIONS.VIEW_APPOINTMENTS],
    comingSoon: true,
  },
  {
    title: "Billing",
    href: "/dashboard/billing",
    icon: Receipt,
    requires: [PERMISSIONS.VIEW_BILLING],
    comingSoon: true,
  },
  {
    title: "AI Receptionist",
    href: "/dashboard/ai-receptionist",
    icon: MessageSquareText,
    requires: [PERMISSIONS.MANAGE_CLINIC_SETTINGS],
    comingSoon: true,
  },
  {
    title: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    requires: [PERMISSIONS.VIEW_ANALYTICS],
    comingSoon: true,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    requires: [PERMISSIONS.MANAGE_CLINIC_SETTINGS],
    comingSoon: true,
  },
];

export function visibleNavItems(role: Role): NavItem[] {
  return dashboardNavItems.filter(
    (item) => !item.requires || item.requires.some((p) => hasPermission(role, p)),
  );
}
