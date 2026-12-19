import { BAND_BG } from "./bands";
import type { Interest } from "@/content/about";
import { photoSources } from "@/content/photos";

// One interest on the About page: its photo, or a colour band with its name
// when it has no photo, over a short description.
export default function InterestCard({ interest }: { interest: Interest }) {
  return (
    <article data-interest={interest.name} className="h-full overflow-hidden rounded-md border-[1.5px] border-ink bg-card shadow-pop">
      <div className="aspect-[4/3] border-b-[1.5px] border-ink">
        {interest.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            {...photoSources(interest.photo.name)}
            sizes="(min-width: 1024px) 20rem, (min-width: 640px) 45vw, 90vw"
            width={960}
            height={720}
            alt={interest.photo.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            style={{ objectPosition: interest.photo.focus ?? "50% 50%" }}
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
