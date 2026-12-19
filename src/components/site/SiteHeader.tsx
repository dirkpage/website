import Link from "next/link";
import Mark from "./Mark";
import ThemeToggle from "./ThemeToggle";

type Section = "about" | "projects" | "resume";

const NAV: { section: Section; label: string; href: string }[] = [
  { section: "about", label: "About", href: "/about/" },
  { section: "projects", label: "Projects", href: "/projects/" },
  // The resume has its own root layout, so following this is a full page load.
  { section: "resume", label: "Resume", href: "/resume/" },
];

// Header for every main-site and games page. Fits on one row at 360px: below
// sm the "dirkpage.dev" wordmark is visually hidden (it stays the home link's
// accessible name), and so is the back link's label. `wide` matches the wider
// content of the game pages.
export default function SiteHeader({
  current,
  back,
  wide = false,
}: {
  current?: Section;
  back?: { href: string; label: string };
  wide?: boolean;
}) {
  return (
    <header
      data-site-header
      className={`mx-auto flex w-full items-center ${wide ? "max-w-[1440px]" : "max-w-5xl"} gap-3 px-5 py-4 sm:gap-4 sm:px-8`}
    >
      {back && (
        <Link href={back.href} className="shrink-0 font-mono text-sm text-ink-muted hover:text-ink">
          <span aria-hidden="true">←</span> <span className="max-sm:sr-only">{back.label}</span>
        </Link>
      )}
      <Link href="/" className="mr-auto flex shrink-0 items-center gap-2 text-sm font-medium">
        <Mark className="size-7" />
        <span className="max-sm:sr-only">dirkpage.dev</span>
      </Link>
      <nav aria-label="Main" className="flex items-center gap-3 text-sm sm:gap-5">
        {NAV.map(({ section, label, href }) => (
          <Link
            key={section}
            href={href}
            aria-current={current === section ? "page" : undefined}
            className="decoration-accent decoration-2 underline-offset-4 hover:underline aria-[current=page]:underline"
          >
            {label}
          </Link>
        ))}
      </nav>
      <ThemeToggle />
    </header>
  );
}
