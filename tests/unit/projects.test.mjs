// Tests the projects list and the rule that a section with no entries is not shown.
import { test } from "node:test";
import assert from "node:assert/strict";
import { SECTIONS, projects, visibleSections, featuredProjects } from "../../src/content/projects.ts";

const game = (slug, extra = {}) => ({ kind: "game", slug, title: slug, description: "", href: `/${slug}/`, players: "1P", band: "accent", ...extra });
const mod = (slug, extra = {}) => ({ kind: "mod", slug, title: slug, description: "", game: "Starfield", ...extra });

test("visibleSections keeps section order and drops empty kinds", () => {
  const both = visibleSections(SECTIONS, [mod("m1"), game("g1"), game("g2")]);
  assert.deepEqual(
    both.map((s) => [s.id, s.entries.length]),
    [
      ["games", 2],
      ["mods", 1],
    ],
  );
  assert.deepEqual(
    visibleSections(SECTIONS, [game("g1")]).map((s) => s.id),
    ["games"],
  );
  assert.deepEqual(visibleSections(SECTIONS, []), []);
});

test("featuredProjects keeps file order and returns [] when nothing is featured", () => {
  const list = [game("a", { featured: true }), mod("b"), mod("c", { featured: true })];
  assert.deepEqual(
    featuredProjects(list).map((p) => p.slug),
    ["a", "c"],
  );
  assert.deepEqual(featuredProjects([game("a"), mod("b")]), []);
});

test("the shipped list has the badminton game and an in-progress Starfield mod with no link", () => {
  assert.equal(projects.find((p) => p.slug === "badminton")?.href, "/badminton/");
  const starfield = projects.find((p) => p.kind === "mod" && p.game === "Starfield");
  assert.ok(starfield, "no Starfield mod entry");
  assert.equal(starfield.status, "in progress");
  assert.equal(starfield.href, undefined);
});

test("every slug is unique", () => {
  const slugs = projects.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});
