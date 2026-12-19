// Everything listed on /projects/, one entry per project, grouped into the
// sections below by `kind`. A section with no entries is not shown at all.
// Entries marked `featured` also appear in the home page teaser, in this
// file's order.
//
// Imported directly by scripts/check-site.mjs and the unit tests, so keep it
// free of React, Next and path aliases.

// Colour token of a card's label band.
export type Band = "accent" | "highlight" | "accent-alt";

export type ProjectKind = "game" | "mod";

export type GameProject = {
  kind: "game";
  slug: string;
  title: string;
  description: string;
  href: string;
  players: string;
  band: Band;
  featured?: boolean;
};

export type ModProject = {
  kind: "mod";
  slug: string;
  title: string;
  description: string;
  // The game the mod is for.
  game: string;
  // Where it is published. Without one the card is not a link.
  href?: string;
  status?: "in progress";
  featured?: boolean;
};

export type Project = GameProject | ModProject;

export type ProjectSection = { kind: ProjectKind; id: string; heading: string };

export const SECTIONS: ProjectSection[] = [
  { kind: "game", id: "games", heading: "Games" },
  { kind: "mod", id: "mods", heading: "Mods" },
];

export const projects: Project[] = [
  {
    kind: "game",
    slug: "badminton",
    title: "Badminton",
    href: "/badminton/",
    description: "Rally against the computer.",
    players: "1P vs CPU",
    band: "accent-alt",
    featured: true,
  },
  {
    kind: "mod",
    slug: "starfield-mod",
    title: "Starfield mod",
    game: "Starfield",
    // draft: Dirk to rewrite
    description: "My first mod for Starfield, coming to Nexus Mods.",
    status: "in progress",
    featured: true,
  },
];

// The sections that have at least one entry, in SECTIONS order, each with its
// entries in list order.
export function visibleSections(sections: ProjectSection[], list: Project[]): (ProjectSection & { entries: Project[] })[] {
  return sections
    .map((section) => ({ ...section, entries: list.filter((project) => project.kind === section.kind) }))
    .filter((section) => section.entries.length > 0);
}

export function featuredProjects(list: Project[]): Project[] {
  return list.filter((project) => project.featured);
}

export const games: GameProject[] = projects.filter((project): project is GameProject => project.kind === "game");
