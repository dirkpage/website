// The games listed on /games/ and in the home page teaser. Add a game here
// once its page exists. `band` is the colour token of its cartridge label.
//
// Imported directly by scripts/check-site.mjs, so keep it free of React, Next
// and path aliases.

export type Game = {
  slug: string;
  title: string;
  href: string;
  description: string;
  players: string;
  band: "accent" | "highlight" | "accent-alt";
};

export const games: Game[] = [
  {
    slug: "badminton",
    title: "Badminton",
    href: "/badminton/",
    description: "Rally against the computer.",
    players: "1P vs CPU",
    band: "accent-alt",
  },
];
