// The site mark: a lowercase serif "d" on a rounded square.
//
// src/app/icon.svg (the favicon) contains a copy of MARK_LETTER_PATH; the two
// must match. `pnpm icons` checks that and regenerates src/app/favicon.ico and
// src/app/apple-icon.png from icon.svg.
//
// Imported directly by scripts/build-icons.mjs, so keep it free of React,
// Next and path aliases.

export const MARK_VIEWBOX = "0 0 32 32";

// Drawn by hand in the style of Fraunces at weight 500: a stem with a top-left
// serif and a small foot, and a bowl whose sides are thicker than its top and
// bottom. The counter is wound the other way, so it cuts the bowl only.
export const MARK_LETTER_PATH =
  "M16 5H22V24.8H24.5V26.5H18.5V6.8H16Z" +
  "M14.2 12.9A6.2 6.6 0 1 1 14.2 26.1A6.2 6.6 0 1 1 14.2 12.9Z" +
  "M14.8 14.3A3.2 5.2 0 1 0 14.8 24.7A3.2 5.2 0 1 0 14.8 14.3Z";
