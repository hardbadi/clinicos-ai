import Link from "next/link";
import { Stethoscope } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="bg-accent flex size-11 items-center justify-center rounded-full">
        <Stethoscope className="text-accent-foreground size-5" />
      </div>
      <div>
        <h1 className="font-display text-foreground text-2xl font-semibold">Page not found</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <Button asChild>
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
