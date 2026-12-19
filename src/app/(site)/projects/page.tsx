import type { Metadata } from "next";
import CartridgeCard from "@/components/games/CartridgeCard";
import DesktopOnlyNote from "@/components/games/DesktopOnlyNote";
import ModCard from "@/components/projects/ModCard";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { SECTIONS, projects, visibleSections } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Games, mods and other things Dirk Page has made.",
};

// One section per kind of project that has entries; empty kinds are left out.
export default function ProjectsPage() {
  return (
    <>
      <SiteHeader current="projects" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 pt-8 sm:px-8 sm:pt-12">
        <h1 className="font-display text-4xl sm:text-5xl">Projects</h1>
        <p className="mt-2 text-ink-muted">Things I make for fun.</p>
        {visibleSections(SECTIONS, projects).map((section) => (
          <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="mt-12 scroll-mt-6">
            <h2 id={`${section.id}-heading`} className={section.kind === "game" ? "font-pixel text-3xl" : "font-display text-2xl"}>
              {section.heading}
            </h2>
            {section.kind === "game" && (
              <div className="mt-3 max-w-md">
                <DesktopOnlyNote />
              </div>
            )}
            <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {section.entries.map((entry) => (
                <li key={entry.slug}>{entry.kind === "game" ? <CartridgeCard game={entry} /> : <ModCard mod={entry} />}</li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
