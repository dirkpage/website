import type { Metadata } from "next";
import Link from "next/link";
import DesignNotes from "@/components/projects/DesignNotes";
import ExternalMark from "@/components/site/ExternalMark";
import RedirectTo from "@/components/site/RedirectTo";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import { SECTIONS, notesHref, projects } from "@/content/projects";
import { loadNotes } from "@/lib/notes";

const LINK = "underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink";

// One page per project with design notes. A game that plays on this site has
// its notes below the game, so its page here only sends visitors there.
export const dynamicParams = false;

export function generateStaticParams() {
  return projects.filter((project) => project.notes).map(({ slug }) => ({ slug }));
}

function find(slug: string) {
  const project = projects.find((entry) => entry.slug === slug);
  if (!project?.notes) throw new Error(`no design notes for "${slug}"`);
  const ownPage = `/projects/${slug}/`;
  const href = notesHref(project) ?? ownPage;
  return { project, notes: loadNotes(project.notes), movedTo: href === ownPage ? undefined : href };
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { notes, movedTo } = find((await params).slug);
  return movedTo ? { title: notes.title, robots: { index: false } } : { title: notes.title, description: notes.pitch };
}

export default async function ProjectNotesPage({ params }: PageProps<"/projects/[slug]">) {
  const { project, notes, movedTo } = find((await params).slug);
  const section = SECTIONS.find((entry) => entry.kind === project.kind);
  return (
    <>
      {movedTo && (
        <>
          {/* React hoists this into <head>. */}
          <meta httpEquiv="refresh" content={`0; url=${movedTo}`} />
          <RedirectTo href={movedTo} />
        </>
      )}
      <SiteHeader current="projects" back={{ href: `/projects/#${section?.id}`, label: "projects" }} />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 pt-8 sm:px-8 sm:pt-12">
        {movedTo ? (
          <p>
            <Link className={LINK} href={movedTo}>
              {notes.title}: design notes
            </Link>
          </p>
        ) : (
          <>
            <h1 className="font-display text-4xl sm:text-5xl">{notes.title}</h1>
            <DesignNotes notes={notes} headingLevel={2} />
            {notes.link && (
              <p className="mt-8">
                <a className={LINK} href={notes.link}>
                  {project.kind === "mod" ? "Nexus Mods" : "Play"}
                  {!notes.link.startsWith("/") && <ExternalMark />}
                </a>
              </p>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
