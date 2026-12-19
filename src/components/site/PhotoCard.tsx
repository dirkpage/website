import { MARK_LETTER_PATH } from "./mark-path";
import type { Photo } from "@/content/photos";
import { photoSources } from "@/content/photos";

const SHADOWS = {
  accent: "shadow-[4px_4px_0_var(--accent)]",
  "accent-alt": "shadow-[4px_4px_0_var(--accent-alt)]",
};

// A photo pinned to the page: outlined, slightly tilted, with a coloured
// offset shadow. With no photo it shows the site's "d" mark in the same
// frame, so adding a photo later does not move anything. The mark sits on the
// accent colour, so an accent shadow falls back to ink to stay visible.
export default function PhotoCard({ photo, shadow, priority = false }: { photo?: Photo; shadow: keyof typeof SHADOWS; priority?: boolean }) {
  return (
    <div data-photo-card className={`aspect-[5/6] w-30 shrink-0 rotate-2 overflow-hidden rounded-lg border-[1.5px] border-ink sm:w-40 ${!photo && shadow === "accent" ? "shadow-pop" : SHADOWS[shadow]}`}>
      {photo ? (
        // Plain <img>: the static export serves images as they are, already sized by `pnpm photos`.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          {...photoSources(photo.name)}
          sizes="10rem"
          width={960}
          height={1152}
          alt={photo.alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="size-full object-cover"
          style={{ objectPosition: photo.focus ?? "50% 50%" }}
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-accent">
          <svg viewBox="7 4 19 24" className="w-3/5" aria-hidden="true">
            <path fill="var(--on-accent)" d={MARK_LETTER_PATH} />
          </svg>
        </div>
      )}
    </div>
  );
}
