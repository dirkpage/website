import type { Metadata } from "next";
import InterestCard from "@/components/site/InterestCard";
import PhotoCard from "@/components/site/PhotoCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { about } from "@/content/about";
import { home } from "@/content/home";

export const metadata: Metadata = {
  title: "About",
  description: "Dirk Page outside work: sailing, badminton and making games.",
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader current="about" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 sm:px-8">
        <section className="flex flex-col gap-8 pt-10 sm:flex-row sm:items-center sm:pt-16">
          <PhotoCard photo={about.photo ?? home.photo} shadow="accent-alt" priority />
          <div className="max-w-xl">
            <h1 className="font-display text-4xl sm:text-5xl">About me</h1>
            <div className="mt-4 space-y-3 leading-relaxed">
              {about.statement.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        {about.interests.length > 0 && (
          <section aria-labelledby="interests-heading" className="mt-16">
            <h2 id="interests-heading" className="font-display text-2xl">
              What I&apos;m into
            </h2>
            <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {about.interests.map((interest, index) => (
                <li key={interest.name}>
                  <InterestCard interest={interest} rotate={about.rotatePhotos} delay={index * 1500} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {about.proudOf.length > 0 && (
          <section aria-labelledby="proud-heading" className="mt-16">
            <h2 id="proud-heading" className="font-display text-2xl">
              Proud of
            </h2>
            <ul className="mt-4 space-y-2 border-l-2 border-accent pl-4">
              {about.proudOf.map((item) => (
                <li key={`${item.year} ${item.text}`}>
                  <span className="font-mono text-sm text-ink-muted">{item.year}</span> {item.text}
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
