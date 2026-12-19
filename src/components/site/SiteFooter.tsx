import ExternalMark from "./ExternalMark";

const LINK = "underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink";

// Pages are a full-height flex column (see the (site) layout) whose <main>
// grows, so on short pages this sits at the bottom of the window. It is not
// fixed or sticky: on long pages it simply follows the content.
export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t-[1.5px] border-ink bg-paper-2">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-6 text-sm sm:px-8">
        <a className={LINK} href="https://github.com/dirkpage">
          GitHub
          <ExternalMark />
        </a>
        <a className={LINK} href="mailto:dirkpage@hotmail.com">
          Email
        </a>
        <span className="text-ink-muted sm:ml-auto">© 2026 Dirk Page</span>
      </div>
    </footer>
  );
}
