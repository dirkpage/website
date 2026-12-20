import { BAND_BG } from "./bands";
import PhotoCycle from "./PhotoCycle";
import type { Interest } from "@/content/about";
import { photoSources } from "@/content/photos";

const SIZES = "(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 90vw";

// One interest on the About page: its first photo, or a colour band with its
// name when it has none, over a short description. With `rotate` on, several
// photos take turns; `delay` staggers the first change of rotating cards on
// the same page.
export default function InterestCard({ interest, rotate = false, delay = 0 }: { interest: Interest; rotate?: boolean; delay?: number }) {
  const [first] = interest.photos;
  return (
    <article data-interest={interest.name} className="h-full overflow-hidden rounded-md border-[1.5px] border-ink bg-card shadow-pop">
      <div className="aspect-[4/3] border-b-[1.5px] border-ink">
        {rotate && interest.photos.length > 1 ? (
          <PhotoCycle photos={interest.photos} label={`${interest.name} photos`} sizes={SIZES} width={960} height={720} delay={delay} />
        ) : first ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...photoSources(first.name)}
            sizes={SIZES}
            width={960}
            height={720}
            alt={first.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            style={{ objectPosition: first.focus ?? "50% 50%" }}
          />
        ) : (
          <div className={`flex size-full items-center justify-center font-mono text-lg text-on-accent lowercase ${BAND_BG[interest.band]}`}>
            {interest.name}
          </div>
        )}
      </div>
      <div className="px-4 py-3">
        <h3 className="font-medium">{interest.name}</h3>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">{interest.text}</p>
      </div>
    </article>
  );
}
