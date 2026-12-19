// Site-wide 404 (out/404.html, which GitHub Pages serves for unknown URLs).
// Needed because the site has two root layouts, (site) and (resume).
import type { Metadata } from "next";
import PopCard from "@/components/site/PopCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import ThemeScript from "@/components/site/ThemeScript";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found - Dirk Page",
};

export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-16 sm:px-8 sm:pt-24">
          <p className="font-pixel text-5xl text-ink-muted">404</p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl">That page doesn&apos;t exist.</h1>
          <div className="mt-8 max-w-xs">
            <PopCard href="/" tone="accent">
              Back to dirkpage.dev
            </PopCard>
          </div>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
