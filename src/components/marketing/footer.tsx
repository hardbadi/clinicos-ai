import Link from "next/link";
import { Stethoscope } from "lucide-react";

const columns = [
  {
    title: "Product",
    links: [
      { label: "Features", href: "#features" },
      { label: "How it works", href: "#how-it-works" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Sign in", href: "/sign-in" },
      { label: "Start free trial", href: "/sign-up" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-border/60 border-t py-12">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6 md:flex-row md:justify-between">
        <div className="flex max-w-xs flex-col gap-3">
          <Link
            href="/"
            className="font-display text-foreground flex items-center gap-2 text-base font-semibold"
          >
            <Stethoscope className="text-primary size-5" />
            ClinicOS AI
          </Link>
          <p className="text-muted-foreground text-sm">
            The AI operating system for modern clinics and dental practices.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-2">
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-3">
              <p className="text-foreground text-sm font-medium">{column.title}</p>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-border/60 mx-auto mt-10 max-w-6xl border-t px-4 pt-6 sm:px-6">
        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()} ClinicOS AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
