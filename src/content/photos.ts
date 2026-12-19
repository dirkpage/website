// Photos shown on the site. Originals go in photos/ at the repo root (git
// ignores it); `pnpm photos` writes web-sized WebP copies, with all metadata
// removed, to public/photos/<name>-<width>.webp. Content files refer to a
// photo by that name.
//
// Imported directly by scripts/photos.mjs and the unit tests, so keep it free
// of React, Next and path aliases.

export type Photo = {
  name: string;
  alt: string;
  // CSS object-position for cropping, e.g. "50% 30%". Defaults to the centre.
  focus?: string;
};

export const PHOTO_WIDTHS = [480, 960] as const;

export function photoSources(name: string): { src: string; srcSet: string } {
  const largest = PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1];
  return {
    src: `/photos/${name}-${largest}.webp`,
    srcSet: PHOTO_WIDTHS.map((width) => `/photos/${name}-${width}.webp ${width}w`).join(", "),
  };
}

// The output name for an original file: "Sailing Trip.JPG" -> "sailing-trip",
// "Café.jpg" -> "cafe". Empty when the name has no Latin letters or digits.
export function photoName(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
