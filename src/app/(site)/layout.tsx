import type { Metadata } from "next";
import ThemeScript from "@/components/site/ThemeScript";
import { fontVariables } from "../fonts";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "Dirk Page",
    template: "%s - Dirk Page",
  },
  description: "Dirk Page, software and game developer in Winnipeg, MB.",
};

// Root layout for the main site. The resume page lives in the (resume) route
// group with its own root layout, so its print stylesheet never loads here.
// suppressHydrationWarning: ThemeScript sets data-theme before React hydrates.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
