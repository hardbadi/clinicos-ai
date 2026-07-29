import {
  Users,
  CalendarDays,
  MessageSquareText,
  Receipt,
  ShieldCheck,
  BarChart3,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Patient records that don't live in three places",
    description:
      "History, allergies, insurance, documents, and a full visit timeline for every patient — searchable in seconds, not filed in a drawer.",
  },
  {
    icon: CalendarDays,
    title: "A calendar your front desk actually trusts",
    description:
      "Doctor availability, online booking, reschedules, and waitlists in one view, so double-bookings stop being a Monday-morning problem.",
  },
  {
    icon: MessageSquareText,
    title: "An AI receptionist that never puts a patient on hold",
    description:
      "Answers WhatsApp and email, books appointments, follows up on no-shows, and hands off to a human the moment it should.",
  },
  {
    icon: Receipt,
    title: "Billing that reconciles itself",
    description:
      "Invoices, payments, and refunds tied straight to the visit that generated them — revenue dashboard included, no spreadsheet required.",
  },
  {
    icon: ShieldCheck,
    title: "Built like it holds real medical data — because it does",
    description:
      "Role-based access, full audit logs, and tenant isolation by design, so every clinic's data stays exactly that clinic's data.",
  },
  {
    icon: BarChart3,
    title: "Numbers your owner can act on",
    description:
      "No-show rates, revenue by doctor, AI receptionist performance — the view a clinic owner actually checks before a Monday meeting.",
  },
];

export function Features() {
  return (
    <section id="features" className="border-border/60 border-b py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Everything a modern clinic runs on
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty">
            Not a bloated hospital system. Just the parts a clinic of one to five doctors actually
            uses, every day.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col gap-3">
              <div className="bg-accent flex size-10 items-center justify-center rounded-lg">
                <feature.icon className="text-accent-foreground size-5" />
              </div>
              <h3 className="text-foreground font-medium">{feature.title}</h3>
              <p className="text-muted-foreground text-sm text-pretty">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
