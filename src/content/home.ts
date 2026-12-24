// Home page copy. Draft text: edit freely.

import type { Photo } from "./photos";

export type Home = {
  name: string;
  role: string;
  intro: string;
  // A few sentences in Dirk's own words, under the tagline.
  statement: string[];
  roles: { title: string; org: string; years: string; summary: string }[];
  tags: string[];
  // Dirk's photo for the home page (and About, if about.ts sets none). Unset, the frame shows the "d" mark.
  photo?: Photo;
};

export const home: Home = {
  name: "Dirk Page",
  role: "Software and game developer from Winnipeg, Canada 📍",
  intro: "I build web apps and backends, and make games and mods.",
  statement: [
    "I've spent the last five years building full-stack web apps for startups, where I learned to prototype, ship, and iterate fast.",
    "I'm a problem solver at heart. I'll pick one thing, dig in, and lose track of time until it clicks.",
    "What I care about most is how something feels to use. Whether it's an app or a game, it should make sense right away and be fun to come back to.",
  ],
  roles: [
    {
      title: "Software Developer",
      org: "Eco Inc.",
      years: "2023 – 2026",
      summary: "Backend services in NestJS, chain indexing for EVM and Solana, wallet integrations and AI-assisted workflows.",
    },
    {
      title: "Lead Developer",
      org: "Meta Core Health",
      years: "2020 – 2022",
      summary: "Led a PERN-stack app with Stripe and Slack, and streamed live neurofeedback data to the browser and a VR headset.",
    },
  ],
  tags: ["TypeScript", "React", "Next.js", "Node.js", "NestJS", "PostgreSQL"],
  photo: { name: "rooftop", alt: "Dirk" },
};
