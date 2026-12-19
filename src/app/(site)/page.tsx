import Link from "next/link";
import CartridgeCard from "@/components/games/CartridgeCard";
import PopCard from "@/components/site/PopCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { games } from "@/content/projects";
import { home } from "@/content/home";

const LINK = "underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 sm:px-8">
        <section className="pt-10 sm:pt-20">
          <h1 className="font-display text-[clamp(2.5rem,9vw,4.5rem)] leading-none">{home.name}</h1>
          <p className="mt-3 text-ink-muted">{home.role}</p>
          <p className="mt-5 max-w-xl text-lg">
            {home.intro.before}
            <mark className="bg-highlight px-1 text-on-accent">{home.intro.highlight}</mark>
            {home.intro.after}
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <PopCard href="/resume/" tone="accent">
              Resume
            </PopCard>
            <PopCard href="/games/">Games</PopCard>
            <PopCard href="https://github.com/dirkpage" external>
              GitHub
            </PopCard>
          </div>
        </section>

        <section aria-labelledby="about" className="mt-16 sm:mt-20">
          <h2 id="about" className="font-display text-2xl">
            About
          </h2>
          <div className="mt-3 space-y-3 leading-relaxed">
            {home.about.map((sentence) => (
              <p key={sentence}>{sentence}</p>
            ))}
          </div>
        </section>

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

        <section aria-labelledby="games-heading" className="mt-16 sm:mt-20">
          <h2 id="games-heading" className="font-display text-2xl">
            Games
          </h2>
          <p className="mt-1 text-ink-muted">Small things I made for fun.</p>
          <div className="mt-4 max-w-xs">
            <CartridgeCard game={games[0]} />
          </div>
          <p className="mt-4 text-sm">
            <Link className={LINK} href="/games/">
              All games →
            </Link>
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
