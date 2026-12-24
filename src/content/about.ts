// About page copy. Draft text: Dirk rewrites it in his own words.
//
// An interest shows its first photo (see src/content/photos.ts for how to add
// one), or a colour band when it has none. With `rotatePhotos` on, a card with
// several photos fades through them in list order. "Proud of" is not shown
// until it has at least one entry.
//
// Imported directly by the unit tests, so keep it free of React, Next and
// path aliases.
import type { Photo } from "./photos";
import type { Band } from "./projects";

export type Interest = { name: string; text: string; band: Band; photos: Photo[] };

export type Achievement = { year: string; text: string };

export const about: {
  statement: string[];
  photo?: Photo;
  interests: Interest[];
  proudOf: Achievement[];
  rotatePhotos: boolean;
} = {
  statement: [
    "I'm a problem solver at heart. I'll pick one thing, dig in, and lose track of time until it clicks.",
    // draft: Dirk to rewrite the rest
    "I've spent the last five years building full-stack web apps, backend APIs and data-indexing services at startups, mostly in TypeScript, React, Node.js and NestJS.",
    "I like moving between frontend, backend and tooling, and I'm finishing a B.Sc. in Computer Science at the University of Manitoba.",
  ],
  // The About page's photo card; the home page uses the rooftop photo in home.ts.
  photo: { name: "dirk-kid", alt: "Dirk as a kid" },
  interests: [
    {
      name: "Game development",
      text: "I make games and mods. When I like a game, I want to take it apart and change it.",
      band: "accent-alt",
      photos: [{ name: "game-development", alt: "The badminton game" }],
    },
    {
      name: "Badminton",
      text: "I play badminton regularly to stay fit, and I love competing in tournaments.",
      band: "highlight",
      photos: [
        { name: "badminton-1", alt: "Dirk playing badminton" },
        { name: "badminton-2", alt: "Dirk playing badminton" },
        { name: "badminton-3", alt: "Dirk playing badminton" },
      ],
    },
    {
      name: "Sailing",
      text: "In warmer weather, I enjoy sailing my Laser on Lake Manitoba.",
      band: "accent",
      photos: [{ name: "sailing", alt: "Dirk sailing" }],
    },
  ],
  proudOf: [],
  // Off until more than one card has several photos: a lone rotating card looks odd.
  rotatePhotos: false,
};

// "Outside work: sailing, badminton and game development." for the home page.
export function interestsSentence(names: string[]): string {
  const lower = names.map((name) => name.toLowerCase());
  if (lower.length === 0) return "";
  const list = lower.length === 1 ? lower[0] : `${lower.slice(0, -1).join(", ")} and ${lower[lower.length - 1]}`;
  return `Outside work: ${list}.`;
}
