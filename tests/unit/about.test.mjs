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
  assert.equal(about.interests[0].photo?.name, "sailing");
  // No badminton photo chosen yet, so that card shows its colour band.
  assert.equal(about.interests[1].photo, undefined);
  assert.equal(about.interests[2].photo?.name, "game-development");
  assert.ok(about.statement.length > 0);
});
