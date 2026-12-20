// Tests the About page content and the home page's sentence about it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { about, interestsSentence } from "../../src/content/about.ts";

test("interestsSentence lists interests in lower case", () => {
  assert.equal(interestsSentence(["Sailing"]), "Outside work: sailing.");
  assert.equal(interestsSentence(["Sailing", "Badminton"]), "Outside work: sailing and badminton.");
  assert.equal(interestsSentence(["Sailing", "Badminton", "Game development"]), "Outside work: sailing, badminton and game development.");
  assert.equal(interestsSentence([]), "");
});

test("the shipped About content", () => {
  assert.deepEqual(
    about.interests.map((i) => i.name),
    ["Sailing", "Badminton", "Game development"],
  );
  assert.deepEqual(about.proudOf, []);
  assert.equal(about.photo?.name, "dirk-kid");
  assert.deepEqual(
    about.interests.map((i) => i.photos.map((p) => p.name)),
    [["sailing"], ["badminton-1", "badminton-2", "badminton-3"], ["game-development"]],
  );
  for (const interest of about.interests) for (const photo of interest.photos) assert.ok(photo.alt.trim(), `${photo.name} has alt text`);
  assert.ok(about.statement.length > 0);
  // Rotation is built but switched off until more cards have several photos.
  assert.equal(about.rotatePhotos, false);
});
