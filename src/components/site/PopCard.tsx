import Link from "next/link";
import type { ReactNode } from "react";
import ExternalMark from "./ExternalMark";

const TONES = {
  accent: "bg-accent text-on-accent",
  plain: "bg-card text-ink",
};

// Outlined card link with a hard offset shadow. It lifts on hover and presses
// in on click (both off under prefers-reduced-motion). An external card
// opens in the same tab and is marked with an arrow.
export default function PopCard({
  href,
  tone = "plain",
  external = false,
  className = "",
  children,
}: {
  href: string;
  tone?: keyof typeof TONES;
  external?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const classes = `block rounded-md border-[1.5px] border-ink px-4 py-3 font-medium shadow-pop motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)] ${TONES[tone]} ${className}`;
  return external ? (
    <a href={href} className={classes}>
      {children}
      <ExternalMark />
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children}
    </Link>
  );
}
