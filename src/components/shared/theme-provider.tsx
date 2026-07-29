"use client";

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Wraps next-themes rather than using it directly to filter one known,
 * confirmed-cosmetic console error: React 19.2+ warns on any <script>
 * tag rendered inside a component, and next-themes injects exactly one
 * (deliberately — it's how it sets the theme class before hydration to
 * prevent a flash of the wrong theme). This is a real, widely-reported
 * upstream incompatibility (next-themes hasn't shipped a release in
 * over a year), confirmed across multiple independent reports as a
 * false-positive warning with no functional impact — the script still
 * runs correctly during SSR; only the dev-overlay warning is wrong.
 * There's no code of ours to fix here. This filters that one exact
 * message and lets every other console.error through unchanged.
 */
export function ThemeProvider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  React.useEffect(() => {
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      if (typeof args[0] === "string" && args[0].includes("Encountered a script tag")) {
        return;
      }
      originalError(...args);
    };
    return () => {
      console.error = originalError;
    };
  }, []);

  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}
