// Home page copy. Draft text: edit freely.

import type { Photo } from "./photos";

export type Home = {
  name: string;
  role: string;
  intro: { before: string; highlight: string; after: string };
  // A few sentences in Dirk's own words, under the tagline.
  statement: string[];
  roles: { title: string; org: string; years: string; summary: string }[];
  tags: string[];
  // Dirk's photo for the home and About pages. Unset, the frame shows the "d" mark.
  photo?: Photo;
};

export const home: Home = {
  name: "Dirk Page",
  role: "Software developer in Winnipeg",
  intro: { before: "I build web apps and backends, and make ", highlight: "games and mods", after: "." },
  // draft: Dirk to rewrite
  statement: [
    "I've spent the last five years building full-stack web apps, backend APIs and data-indexing services at startups, mostly in TypeScript, React, Node.js and NestJS.",
    "I like moving between frontend, backend and tooling, and I'm finishing a B.Sc. in Computer Science at the University of Manitoba.",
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
};
