import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: {
    default: "Dirk Page",
    template: "%s - Dirk Page",
  },
  description: "Dirk Page, software developer in Winnipeg, MB.",
};

// Root layout for the main site. The resume page lives in the (resume) route
// group with its own root layout, so its print stylesheet never loads here.
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
