import Link from "next/link";
import { Users, CalendarDays, Receipt, MessageSquareText } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentUser } from "@/lib/auth/current-user";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { countActivePatients } from "@/modules/patients/queries";

const previewCards = [
  { title: "Today's appointments", icon: CalendarDays, availableFrom: "Phase 4" },
  { title: "Outstanding invoices", icon: Receipt, availableFrom: "Phase 6" },
  { title: "AI receptionist activity", icon: MessageSquareText, availableFrom: "Phase 5" },
];

export default async function DashboardOverviewPage() {
  const [{ user, clinic }, patientCount] = await Promise.all([
    getCurrentUser(),
    countActivePatients(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-foreground text-2xl font-semibold">
          Welcome back{user.firstName ? `, ${user.firstName}` : ""}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {clinic.name} · Signed in as {ROLE_LABELS[user.role]}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/dashboard/patients">
          <Card className="hover:border-primary/50 transition-colors">
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">Patients</CardTitle>
              <Users className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
              <span className="text-foreground text-2xl font-semibold">{patientCount}</span>
            </CardContent>
          </Card>
        </Link>

        {previewCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                {card.title}
              </CardTitle>
              <card.icon className="text-muted-foreground size-4" />
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-foreground/40 text-2xl font-semibold">—</span>
                <Badge variant="outline" className="text-[10px]">
                  {card.availableFrom}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>What&apos;s next</CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground text-sm">
          <p>
            Patient records are live — search, profiles, medical history, and documents. The
            appointment calendar, billing, and AI receptionist switch on module by module in the
            phases ahead, starting with Appointment Management next.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
