import { Stethoscope, Users2, Building2 } from "lucide-react";

// Deliberately framed as personas rather than customer testimonials —
// ClinicOS AI doesn't have live customers to quote yet, and inventing
// quotes attributed to fictional clinics would be misleading marketing
// copy. Swap this section for real testimonials once there's a first
// cohort of clinics live on the platform.
const personas = [
  {
    icon: Stethoscope,
    title: "The solo practice",
    quote:
      "One doctor, one assistant, and a phone that doesn't stop ringing during patient hours — the AI receptionist exists for exactly this.",
  },
  {
    icon: Users2,
    title: "The family clinic",
    quote:
      "Two or three doctors sharing one front desk, where a double-booking on a Saturday morning is a real, recurring headache.",
  },
  {
    icon: Building2,
    title: "The growing diagnostic center",
    quote:
      "Multiple doctors, a real patient volume, and a spreadsheet-based billing process that stopped scaling six months ago.",
  },
];

export function WhoItsFor() {
  return (
    <section className="border-border/60 border-b py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Built for clinics like yours
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty">
            ClinicOS AI is early — these are the clinics we&apos;re building for first.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {personas.map((persona) => (
            <div
              key={persona.title}
              className="border-border bg-card flex flex-col gap-3 rounded-xl border p-6"
            >
              <persona.icon className="text-primary size-6" />
              <h3 className="text-foreground font-medium">{persona.title}</h3>
              <p className="text-muted-foreground text-sm text-pretty">{persona.quote}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
