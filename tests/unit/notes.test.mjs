// Tests the design-notes parser and that notes files and projects match up.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { NOTES_SECTIONS, loadNotes, parseNotes } from "../../src/lib/notes.ts";
import { notesHref, projects } from "../../src/content/projects.ts";

const header = (lines) => `---\n${lines.join("\n")}\n---\n\n`;
const HEAD = header(["title: Test: the game", "pitch: A game.", "status: Shipped", "tags: C#, Game AI , State machines"]);

test("parseNotes reads the header, keeping colons in values and splitting tags", () => {
  const notes = parseNotes(HEAD + "## Inspiration\n\nText.\n", "test.md");
  assert.equal(notes.title, "Test: the game");
  assert.equal(notes.pitch, "A game.");
  assert.equal(notes.status, "Shipped");
  assert.equal(notes.link, undefined);
  assert.deepEqual(notes.tags, ["C#", "Game AI", "State machines"]);
});

test("parseNotes splits the body into rendered sections", () => {
  const notes = parseNotes(HEAD + "## Inspiration\n\nSome **bold** text.\n\n## Techniques\n\n- One\n- Two\n", "test.md");
  assert.deepEqual(notes.sections.map((s) => s.heading), ["Inspiration", "Techniques"]);
  assert.match(notes.sections[0].html, /<strong>bold<\/strong>/);
  assert.doesNotMatch(notes.sections[0].html, /<h2/);
  assert.match(notes.sections[1].html, /<li>One<\/li>/);
});

test("parseNotes accepts Windows line endings", () => {
  const notes = parseNotes((HEAD + "## Inspiration\n\nText.\n").replaceAll("\n", "\r\n"), "test.md");
  assert.equal(notes.pitch, "A game.");
  assert.equal(notes.sections.length, 1);
});

test("parseNotes rejects bad files, naming the file", () => {
  const bad = {
    "no header": "## Inspiration\n\nText.\n",
    "no title": header(["pitch: A game."]) + "## Inspiration\n\nText.\n",
    "empty pitch": header(["title: Test", "pitch:"]) + "## Inspiration\n\nText.\n",
    "no sections": HEAD,
    "sections out of order": HEAD + "## Techniques\n\nText.\n\n## Inspiration\n\nText.\n",
    "a repeated section": HEAD + "## Inspiration\n\nText.\n\n## Inspiration\n\nText.\n",
    "an unknown section": HEAD + "## Credits\n\nText.\n",
    "text before the first section": HEAD + "Hello.\n\n## Inspiration\n\nText.\n",
  };
  for (const [what, raw] of Object.entries(bad)) {
    assert.throws(() => parseNotes(raw, "test.md"), /test\.md/, what);
  }
});

test("the Badminton V1 notes load with every section but the log", () => {
  const notes = loadNotes("badminton-v1");
  assert.equal(notes.title, "Badminton V1");
  assert.deepEqual(notes.sections.map((s) => s.heading), NOTES_SECTIONS.filter((s) => s !== "Log"));
});

test("every notes file belongs to one project, and every project's notes exist", () => {
  const files = readdirSync(new URL("../../src/content/notes/", import.meta.url)).map((f) => f.replace(/\.md$/, ""));
  const used = projects.flatMap((p) => (p.notes ? [p.notes] : []));
  assert.deepEqual(used.toSorted(), files.toSorted());
  for (const name of used) loadNotes(name);
});

test("notesHref points at the game's own page when it plays here, else at a notes page", () => {
  const base = { slug: "x", title: "X", description: "", notes: "x" };
  assert.equal(notesHref({ ...base, kind: "game", href: "/x/", players: "1P", band: "accent" }), "/x/#design-notes");
  assert.equal(notesHref({ ...base, kind: "game", href: "https://example.com/x", players: "1P", band: "accent" }), "/projects/x/");
  assert.equal(notesHref({ ...base, kind: "mod", game: "Starfield" }), "/projects/x/");
  assert.equal(notesHref({ ...base, kind: "mod", game: "Starfield", notes: undefined }), undefined);
});
