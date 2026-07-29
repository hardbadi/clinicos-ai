import Link from "next/link";
import { Stethoscope } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted/30 flex min-h-dvh flex-col items-center justify-center gap-8 px-4 py-12">
      <Link
        href="/"
        className="font-display text-foreground flex items-center gap-2 text-lg font-semibold"
      >
        <Stethoscope className="text-primary size-5" />
        ClinicOS AI
      </Link>
      {children}
    </div>
  );
}
