import { Plus } from "lucide-react";

const faqs = [
  {
    question: "Do I need to migrate my existing patient records?",
    answer:
      "You can start fresh and add patients as they visit, or bring in your existing records — our team can help import from a spreadsheet or your current system during onboarding.",
  },
  {
    question: "How does the AI receptionist actually work?",
    answer:
      "It connects to your clinic's WhatsApp Business number and email. When a patient messages, it checks real availability, books directly onto the calendar, and hands off to your front desk for anything it isn't confident about.",
  },
  {
    question: "Is my clinic's data isolated from other clinics?",
    answer:
      "Yes. Every clinic's data is isolated at the database level, not just in the app — one clinic's staff can never see another clinic's patients, appointments, or billing, even through a bug.",
  },
  {
    question: "Can I control what each staff role can see?",
    answer:
      "Owners, doctors, receptionists, and assistants each see a different, purpose-built view — a receptionist can manage appointments and billing without seeing clinic-wide financial reports, for example.",
  },
  {
    question: "What happens if I want to cancel?",
    answer:
      "You can export your patient records, appointment history, and invoices at any time — your data is always yours to take with you.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="py-20 sm:py-28">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Questions clinics ask us
          </h2>
        </div>

        <div className="divide-border mt-12 flex flex-col divide-y">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="text-foreground flex cursor-pointer list-none items-center justify-between gap-4 text-left font-medium">
                {faq.question}
                <Plus className="text-muted-foreground size-4 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="text-muted-foreground mt-3 text-sm text-pretty">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
