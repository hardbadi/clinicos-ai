"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import type { Role } from "@prisma/client";

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { visibleNavItems, type NavItem } from "@/config/site";

export function SearchCommand({ role }: { role: Role }) {
  const [open, setOpen] = React.useState(false);
  const router = useRouter();
  // Same reasoning as nav-links.tsx: resolved client-side from `role`
  // rather than received as a prop, since NavItem's `icon` field can't
  // cross the Server->Client boundary.
  const items = visibleNavItems(role);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(item: NavItem) {
    setOpen(false);
    if (!item.comingSoon) router.push(item.href);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="border-input text-muted-foreground hover:bg-accent/50 flex h-9 w-full max-w-xs items-center gap-2 rounded-md border bg-transparent px-3 text-sm shadow-xs transition-colors"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search ClinicOS...</span>
        <kbd className="border-border bg-muted text-muted-foreground rounded border px-1.5 py-0.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search" description="Jump to a page">
        <CommandInput placeholder="Search pages..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Pages">
            {items.map((item) => (
              <CommandItem key={item.href} onSelect={() => go(item)}>
                <item.icon className="size-4" />
                {item.title}
                {item.comingSoon && (
                  <span className="text-muted-foreground ml-auto text-xs">Coming soon</span>
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
}
