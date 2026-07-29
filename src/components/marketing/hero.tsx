import Link from "next/link";
import { ArrowRight, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HeroChatMockup } from "@/components/marketing/hero-chat-mockup";

export function Hero() {
  return (
    <section className="border-border/60 relative overflow-hidden border-b">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,var(--accent),transparent)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
        <div className="flex flex-col gap-6">
          <span className="border-border bg-card text-muted-foreground inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium">
            Built for clinics and dental practices
          </span>

          <h1 className="font-display text-foreground text-4xl leading-[1.1] font-semibold text-balance sm:text-5xl">
            Run your clinic without living in a WhatsApp group.
          </h1>

          <p className="text-muted-foreground max-w-lg text-lg text-pretty">
            Patient records, appointments, and billing in one place — plus an AI receptionist that
            answers patients on WhatsApp and books the visit itself, day or night.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild>
              <Link href="/sign-up">
                Start your free trial
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#how-it-works">See how it works</a>
            </Button>
          </div>

          <ul className="text-muted-foreground flex flex-col gap-1.5 pt-2 text-sm sm:flex-row sm:gap-5">
            {["No credit card to start", "Live in one afternoon", "Your data, your clinic"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="text-primary size-4" />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        <HeroChatMockup />
      </div>
    </section>
  );
}
