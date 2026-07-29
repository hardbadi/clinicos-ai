import { CalendarDays, FileText, Paperclip, History } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import type { TimelineEntry } from "@/modules/patients/queries";

const ICONS: Record<TimelineEntry["type"], typeof CalendarDays> = {
  appointment: CalendarDays,
  medical_record: FileText,
  document: Paperclip,
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export function PatientTimeline({ entries }: { entries: TimelineEntry[] }) {
  if (entries.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="Nothing recorded yet"
        description="Appointments, medical records, and documents for this patient will show up here as they're added."
      />
    );
  }

  return (
    <ol className="flex flex-col gap-0.5">
      {entries.map((entry) => {
        const Icon = ICONS[entry.type];
        return (
          <li key={`${entry.type}-${entry.id}`} className="flex gap-3 py-3">
            <div className="bg-muted flex size-8 shrink-0 items-center justify-center rounded-full">
              <Icon className="text-muted-foreground size-4" />
            </div>
            <div className="border-border flex-1 border-b pb-3 last:border-b-0">
              <p className="text-foreground text-sm font-medium">{entry.title}</p>
              {entry.description && (
                <p className="text-muted-foreground text-sm">{entry.description}</p>
              )}
              <p className="text-muted-foreground mt-0.5 text-xs">{formatDate(entry.date)}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
