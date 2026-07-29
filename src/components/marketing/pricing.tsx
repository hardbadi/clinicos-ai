import Link from "next/link";
import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Pricing figures below are illustrative placeholders (₹, monthly per
// clinic), not confirmed numbers — swap these before launch. Flagged
// here and called out separately in the Phase 2 report.
const tiers = [
  {
    name: "Starter",
    price: "₹2,999",
    description: "For a single-doctor practice getting off paper.",
    features: [
      "Up to 2 staff accounts",
      "Patient records & documents",
      "Appointment calendar",
      "Basic billing & invoices",
    ],
    cta: "Start free trial",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "₹7,999",
    description: "For clinics with a full front desk and 2–5 doctors.",
    features: [
      "Everything in Starter",
      "Unlimited staff accounts",
      "Patient portal",
      "Analytics & reporting",
      "Priority support",
    ],
    cta: "Start free trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For multi-location practices and diagnostic chains.",
    features: [
      "Everything in Growth",
      "Multiple clinic locations",
      "Custom roles & permissions",
      "Dedicated onboarding",
    ],
    cta: "Talk to us",
    highlighted: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="border-border/60 border-b py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Simple pricing, per clinic
          </h2>
          <p className="text-muted-foreground mt-3 text-pretty">
            The AI Receptionist is available as an add-on on any plan once your clinic is set up.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <Card
              key={tier.name}
              className={cn(
                "relative flex flex-col",
                tier.highlighted && "border-primary shadow-md",
              )}
            >
              {tier.highlighted && (
                <span className="bg-primary text-primary-foreground absolute -top-3 left-6 rounded-full px-2.5 py-0.5 text-xs font-medium">
                  Most popular
                </span>
              )}
              <CardHeader className="gap-1">
                <p className="text-foreground font-medium">{tier.name}</p>
                <p className="text-foreground text-3xl font-semibold">
                  {tier.price}
                  {tier.price !== "Custom" && (
                    <span className="text-muted-foreground text-sm font-normal"> /month</span>
                  )}
                </p>
                <p className="text-muted-foreground text-sm">{tier.description}</p>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-6">
                <ul className="flex flex-1 flex-col gap-2.5">
                  {tier.features.map((feature) => (
                    <li key={feature} className="text-foreground flex items-center gap-2 text-sm">
                      <Check className="text-primary size-4 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant={tier.highlighted ? "default" : "outline"} asChild>
                  <Link href="/sign-up">{tier.cta}</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
