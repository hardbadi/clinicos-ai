const steps = [
  {
    number: "01",
    title: "Set up your clinic",
    description:
      "Add your doctors, their schedules, and your services. Most clinics are fully configured in under an hour.",
  },
  {
    number: "02",
    title: "Bring your team in",
    description:
      "Invite receptionists and doctors with the right role from day one — everyone sees exactly what their job needs, nothing else.",
  },
  {
    number: "03",
    title: "Turn on the AI receptionist",
    description:
      "Connect WhatsApp and email. Patients start booking themselves within minutes, and your front desk stops fielding the easy questions.",
  },
  {
    number: "04",
    title: "Watch it pay for itself",
    description:
      "Fewer no-shows, faster billing, and a front desk with time to actually help the patient standing in front of them.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-border/60 border-b py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Live in one afternoon
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty">
            No IT department required. Here&apos;s the actual order clinics go through.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div key={step.number} className="flex flex-col gap-2">
              <span className="font-display text-primary/30 text-3xl font-semibold">
                {step.number}
              </span>
              <h3 className="text-foreground font-medium">{step.title}</h3>
              <p className="text-muted-foreground text-sm text-pretty">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
