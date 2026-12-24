import { readFileSync } from "node:fs";
import { join } from "node:path";
import { marked } from "marked";

// Design notes, one Markdown file per project in src/content/notes/, read at
// build time. The layout is set by docs/specs/2026-12-20-project-notes-format.md:
// a header of `key: value` lines, then these sections in this order.
export const NOTES_SECTIONS = [
  "Inspiration",
  "End goal",
  "Techniques",
  "Design decisions and tradeoffs",
  "Playtesting",
  "What I learned",
  "Future work",
  "Log",
];

export type NotesSection = { heading: string; html: string };

export type ProjectNotes = {
  title: string;
  pitch: string;
  status?: string;
  dates?: string;
  platform?: string;
  link?: string;
  tags: string[];
  sections: NotesSection[];
};

// `file` is only used to name the file in errors, which stop the build.
export function parseNotes(raw: string, file: string): ProjectNotes {
  const fail = (problem: string) => new Error(`${file}: ${problem}`);
  const text = raw.replaceAll("\r\n", "\n");

  const header = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!header) throw fail("no header block at the top");
  const fields = new Map<string, string>();
  for (const line of header[1].split("\n")) {
    const colon = line.indexOf(":");
    if (colon > 0) fields.set(line.slice(0, colon).trim(), line.slice(colon + 1).trim());
  }
  const title = fields.get("title");
  const pitch = fields.get("pitch");
  if (!title) throw fail("no title in the header");
  if (!pitch) throw fail("no pitch in the header");

  const sections: { heading: string; markdown: string }[] = [];
  for (const token of marked.lexer(text.slice(header[0].length))) {
    if (token.type === "heading" && token.depth === 2) {
      const position = NOTES_SECTIONS.indexOf(token.text);
      const previous = sections.length ? NOTES_SECTIONS.indexOf(sections[sections.length - 1].heading) : -1;
      if (position === -1) throw fail(`unknown section "${token.text}"`);
      if (position <= previous) throw fail(`section "${token.text}" is repeated or out of order`);
      sections.push({ heading: token.text, markdown: "" });
    } else if (sections.length) {
      sections[sections.length - 1].markdown += token.raw;
    } else if (token.type !== "space") {
      throw fail("text before the first section");
    }
  }
  if (!sections.length) throw fail("no sections");

  return {
    title,
    pitch,
    status: fields.get("status") || undefined,
    dates: fields.get("dates") || undefined,
    platform: fields.get("platform") || undefined,
    link: fields.get("link") || undefined,
    tags: (fields.get("tags") ?? "").split(",").map((tag) => tag.trim()).filter(Boolean),
    sections: sections.map(({ heading, markdown }) => ({ heading, html: marked.parse(markdown, { async: false }) })),
  };
}

export function loadNotes(name: string): ProjectNotes {
  const file = join("src", "content", "notes", `${name}.md`);
  return parseNotes(readFileSync(join(process.cwd(), file), "utf8"), file);
}
