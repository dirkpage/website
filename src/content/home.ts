// Home page copy. Draft text: edit freely.

import type { Photo } from "./photos";

export type Home = {
  name: string;
  role: string;
  intro: string;
  // A few sentences in Dirk's own words, under the tagline.
  statement: string[];
  // `tools` are the small tags under each job.
  roles: { title: string; org: string; years: string; summary: string; tools: string[] }[];
  // Dirk's photo for the home page (and About, if about.ts sets none). Unset, the frame shows the "d" mark.
  photo?: Photo;
};

export const home: Home = {
  name: "Dirk Page",
  role: "Software and game developer from Winnipeg, Canada 📍",
  intro: "I build web apps and backends, and make games and mods.",
  statement: [
    "I've spent the last five years building full-stack web apps for startups, where I learned to prototype, ship, and iterate fast.",
    "What I care about most is how something feels to use. Whether it's an app or a game, it should make sense right away and be fun to come back to.",
  ],
  roles: [
    {
      title: "Software Developer",
      org: "Eco Inc.",
      years: "2023 – 2026",
      summary:
        "Started on the frontend at a web3 startup, then moved into backend work: building services, indexing blockchain data and improving performance.",
      tools: ["TypeScript", "NestJS", "React", "Next.js"],
    },
    {
      title: "Lead Developer",
      org: "Meta Core Health",
      years: "2020 – 2022",
      summary:
        "Led development of a PERN-stack web app, and built the C# app that streamed live neurofeedback data to it and a VR headset.",
      tools: ["React", "Node.js", "PostgreSQL", "C#", "AWS"],
    },
  ],
  photo: { name: "rooftop", alt: "Dirk" },
};
