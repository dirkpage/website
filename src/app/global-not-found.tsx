// Site-wide 404 (out/404.html, which GitHub Pages serves for unknown URLs).
// Needed because the site has two root layouts, (site) and (resume).
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Page not found - Dirk Page",
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main style={{ minHeight: "100vh", display: "grid", placeContent: "center", textAlign: "center", gap: 12 }}>
          <h1 style={{ margin: 0 }}>404</h1>
          <p style={{ margin: 0 }}>That page doesn&apos;t exist.</p>
          <Link href="/" style={{ color: "inherit" }}>
            Back to dirkpage.dev
          </Link>
        </main>
      </body>
    </html>
  );
}
