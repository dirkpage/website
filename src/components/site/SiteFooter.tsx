const LINK = "underline decoration-accent decoration-2 underline-offset-4 hover:decoration-ink";

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t-[1.5px] border-ink bg-paper-2">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-6 text-sm sm:px-8">
        <a className={LINK} href="https://github.com/dirkpage">
          GitHub
        </a>
        <a className={LINK} href="mailto:dirkpage@hotmail.com">
          Email
        </a>
        <span className="text-ink-muted sm:ml-auto">© 2026 Dirk Page</span>
      </div>
    </footer>
  );
}
