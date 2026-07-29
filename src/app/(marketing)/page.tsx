import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { Hero } from "@/components/marketing/hero";
import { Features } from "@/components/marketing/features";
import { HowItWorks } from "@/components/marketing/how-it-works";
import { Pricing } from "@/components/marketing/pricing";
import { WhoItsFor } from "@/components/marketing/who-its-for";
import { FAQ } from "@/components/marketing/faq";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  // A signed-in user landing on "/" (e.g. typing the URL directly, or a
  // bookmark) belongs in the app, not looking at the marketing pitch —
  // proxy.ts doesn't force this redirect because "/" is deliberately
  // public (so signed-out visitors can see it), so it has to happen
  // here. /dashboard's own layout handles onboarding if there's no
  // active organization yet — this redirect doesn't need to know that.
  const { userId } = await auth();
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <WhoItsFor />
      <Pricing />
      <FAQ />

      <section className="border-border/60 border-t py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 text-center sm:px-6">
          <h2 className="font-display text-foreground text-3xl font-semibold sm:text-4xl">
            Give your front desk its time back
          </h2>
          <p className="text-muted-foreground max-w-lg text-pretty">
            Set up your clinic today — no credit card required to start.
          </p>
          <Button size="lg" asChild>
            <Link href="/sign-up">
              Start your free trial
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      </section>
    </>
  );
}
