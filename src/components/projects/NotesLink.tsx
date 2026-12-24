import Link from "next/link";

// A project card's link to its design notes; nothing when there are none. The
// card's main link covers the card, so this one is raised above it.
export default function NotesLink({ href }: { href?: string }) {
  if (!href) return null;
  return (
    <Link data-notes-link href={href} className="relative z-10 underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink">
      Design notes
    </Link>
  );
}
