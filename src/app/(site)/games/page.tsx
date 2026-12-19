import type { Metadata } from "next";
import Link from "next/link";
import RedirectTo from "@/components/site/RedirectTo";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";

// The games list moved into the Projects page. GitHub Pages has no server
// redirects, so this page redirects in the browser, with a meta refresh and a
// link for visitors without JavaScript.
const TARGET = "/projects/#games";

export const metadata: Metadata = {
  title: "Games moved",
  robots: { index: false },
};

export default function GamesMovedPage() {
  return (
    <>
      {/* React hoists this into <head>. */}
      <meta httpEquiv="refresh" content={`0; url=${TARGET}`} />
      <RedirectTo href={TARGET} />
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-16 sm:px-8">
        <p>
          <Link className="underline decoration-accent decoration-2 underline-offset-4" href={TARGET}>
            Games moved to Projects
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
