import type { NextConfig } from "next";

// Static export for GitHub Pages: `next build` writes plain HTML/CSS/JS to out/.
// No server features (API routes, middleware, per-request rendering).
const nextConfig: NextConfig = {
  output: "export",
  // /resume -> out/resume/index.html, so GitHub Pages serves /resume/ directly.
  trailingSlash: true,
  // Next's image optimizer needs a server; serve images as-is.
  images: { unoptimized: true },
  experimental: {
    // The site has two root layouts ((site) and (resume)), so the 404 page
    // comes from src/app/global-not-found.tsx.
    globalNotFound: true,
  },
};

export default nextConfig;
