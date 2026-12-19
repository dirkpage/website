import { MARK_LETTER_PATH, MARK_VIEWBOX } from "./mark-path";

// The favicon mark, drawn with theme tokens so it follows light/dark mode.
export default function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox={MARK_VIEWBOX} className={className} aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="7" fill="var(--accent)" stroke="var(--ink)" strokeWidth="1.5" />
      <path fill="var(--on-accent)" d={MARK_LETTER_PATH} />
    </svg>
  );
}
