// About page copy. Draft text: Dirk rewrites it in his own words.
//
// An interest shows its photo when it has one (see src/content/photos.ts for
// how to add one), otherwise a colour band. "Proud of" is not shown until it
// has at least one entry.
//
// Imported directly by the unit tests, so keep it free of React, Next and
// path aliases.
import type { Photo } from "./photos";
import type { Band } from "./projects";

export type Interest = { name: string; text: string; band: Band; photo?: Photo };

export type Achievement = { year: string; text: string };

export const about: { statement: string[]; photo?: Photo; interests: Interest[]; proudOf: Achievement[] } = {
  // draft: Dirk to rewrite
  statement: [
    "I've spent the last five years building full-stack web apps, backend APIs and data-indexing services at startups, mostly in TypeScript, React, Node.js and NestJS.",
    "I like moving between frontend, backend and tooling, and I'm finishing a B.Sc. in Computer Science at the University of Manitoba.",
  ],
  // The About page's photo card; the home page uses the headshot in home.ts.
  photo: { name: "dirk-kid", alt: "Dirk as a kid" },
  interests: [
    {
      name: "Sailing",
      // draft: Dirk to rewrite
      text: "I sail whenever I get the chance.",
      band: "accent",
      photo: { name: "sailing", alt: "Dirk sailing" },
    },
    {
      name: "Badminton",
      // draft: Dirk to rewrite
      text: "I play badminton, which is why the first game here is a badminton game.",
      band: "highlight",
    },
    {
      name: "Game development",
      // draft: Dirk to rewrite
      text: "I make small games in my spare time, like the badminton game on this site.",
      band: "accent-alt",
      photo: { name: "game-development", alt: "The badminton game" },
    },
  ],
  proudOf: [],
};

// "Outside work: sailing, badminton and game development." for the home page.
export function interestsSentence(names: string[]): string {
  const lower = names.map((name) => name.toLowerCase());
  if (lower.length === 0) return "";
  const list = lower.length === 1 ? lower[0] : `${lower.slice(0, -1).join(", ")} and ${lower[lower.length - 1]}`;
  return `Outside work: ${list}.`;
}
