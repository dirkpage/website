import type { ProjectNotes } from "@/lib/notes";

// The rendered Markdown of one section: paragraphs and bullet lists.
const PROSE =
  "mt-2 space-y-3 leading-relaxed [&_a]:underline [&_a]:decoration-accent [&_a]:decoration-2 [&_a]:underline-offset-4 [&_li]:pl-1 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-ink-muted";

// A project's design notes: the pitch, the facts, the tags and each section.
// The page around it owns the main heading; `showTitle` adds the notes' own
// title to the facts for pages whose heading says something else.
export default function DesignNotes({
  notes,
  headingLevel,
  showTitle = false,
}: {
  notes: ProjectNotes;
  headingLevel: 2 | 3;
  showTitle?: boolean;
}) {
  const Heading = `h${headingLevel}` as const;
  const facts = [showTitle && notes.title, notes.status, notes.dates, notes.platform].filter(Boolean);
  return (
    <div data-design-notes>
      <p className="mt-3 text-lg">{notes.pitch}</p>
      {facts.length > 0 && <p className="mt-2 font-mono text-sm text-ink-muted">{facts.join(" · ")}</p>}
      {notes.tags.length > 0 && (
        <ul aria-label="Tags" className="mt-4 flex flex-wrap gap-2">
          {notes.tags.map((tag) => (
            <li key={tag} className="rounded-md border-[1.5px] border-ink px-2 py-0.5 text-sm">
              {tag}
            </li>
          ))}
        </ul>
      )}
      {notes.sections.map((section) => (
        <section key={section.heading} className="mt-8">
          <Heading className="font-display text-xl">{section.heading}</Heading>
          <div className={PROSE} dangerouslySetInnerHTML={{ __html: section.html }} />
        </section>
      ))}
    </div>
  );
}
