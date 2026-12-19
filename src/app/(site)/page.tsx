import Link from "next/link";
import CartridgeCard from "@/components/games/CartridgeCard";
import ModCard from "@/components/projects/ModCard";
import PhotoCard from "@/components/site/PhotoCard";
import PopCard from "@/components/site/PopCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { about, interestsSentence } from "@/content/about";
import { home } from "@/content/home";
import { featuredProjects, projects } from "@/content/projects";

const LINK = "underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink";

export default function Home() {
  const featured = featuredProjects(projects);
  const interests = interestsSentence(about.interests.map((interest) => interest.name));
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 sm:px-8">
        <section className="pt-10 sm:pt-20">
          <div className="flex flex-col-reverse gap-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-[clamp(2.5rem,9vw,4.5rem)] leading-none">{home.name}</h1>
              <p className="mt-3 text-ink-muted">{home.role}</p>
              <p className="mt-5 max-w-xl text-lg">
                {home.intro.before}
                <mark className="bg-highlight px-1 whitespace-nowrap text-on-accent">{home.intro.highlight}</mark>
                {home.intro.after}
              </p>
            </div>
            <PhotoCard photo={home.photo} shadow="accent" priority />
          </div>
          <div className="mt-6 max-w-xl space-y-3 leading-relaxed">
            {home.statement.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <PopCard href="/resume/" tone="accent">
              Resume
            </PopCard>
            <PopCard href="/projects/">Projects</PopCard>
            <PopCard href="https://github.com/dirkpage" external>
              GitHub
            </PopCard>
          </div>
        </section>

        {/* Not in the header any more, but old /#work links still land here. */}
        <section id="work" aria-labelledby="work-heading" className="mt-16 scroll-mt-6 sm:mt-20">
          <h2 id="work-heading" className="font-display text-2xl">
            Work
          </h2>
          <ul className="mt-4 grid gap-4">
            {home.roles.map((role) => (
              <li key={role.org} className="rounded-md border-[1.5px] border-ink bg-card px-4 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="font-medium">
                    {role.title}, {role.org}
                  </h3>
                  <span className="text-sm text-ink-muted">{role.years}</span>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{role.summary}</p>
              </li>
            ))}
          </ul>
          <ul aria-label="Tools I use most" className="mt-4 flex flex-wrap gap-2">
            {home.tags.map((tag) => (
              <li key={tag} className="rounded-md border-[1.5px] border-ink px-2 py-0.5 text-sm">
                {tag}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm">
            <Link className={LINK} href="/resume/">
              Full resume
            </Link>
          </p>
        </section>

        {featured.length > 0 && (
          <section aria-labelledby="projects-heading" className="mt-16 sm:mt-20">
            <h2 id="projects-heading" className="font-display text-2xl">
              Projects
            </h2>
            <p className="mt-1 text-ink-muted">Games and mods I make for fun.</p>
            <ul className="mt-4 grid gap-6 sm:grid-cols-2">
              {featured.map((project) => (
                <li key={project.slug}>{project.kind === "game" ? <CartridgeCard game={project} /> : <ModCard mod={project} />}</li>
              ))}
            </ul>
            <p className="mt-4 text-sm">
              <Link className={LINK} href="/projects/">
                All projects →
              </Link>
            </p>
          </section>
        )}

        {interests && (
          <section aria-labelledby="about-teaser" className="mt-16 sm:mt-20">
            <h2 id="about-teaser" className="sr-only">
              About me
            </h2>
            <p>
              {interests}{" "}
              <Link className={LINK} href="/about/">
                More about me →
              </Link>
            </p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
