import { Fraunces, Inter, JetBrains_Mono, Pixelify_Sans } from "next/font/google";

// Self-hosted at build time by next/font. Each font sets a CSS variable that
// globals.css maps to a Tailwind font utility (font-display, font-sans,
// font-pixel, font-mono).
export const fraunces = Fraunces({
  weight: "500",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fraunces",
});

export const inter = Inter({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

// Only the games section uses these two, so they are not preloaded.
export const pixelify = Pixelify_Sans({
  weight: "500",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-pixelify",
  preload: false,
});

export const jetbrainsMono = JetBrains_Mono({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  preload: false,
});

export const fontVariables = [fraunces, inter, pixelify, jetbrainsMono].map((font) => font.variable).join(" ");
