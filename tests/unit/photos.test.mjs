// Tests the photo command (scripts/photos.mjs) and the helpers pages use to
// show its output. Fixtures are made with sharp at test time.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { processAll, processPhoto } from "../../scripts/photos.mjs";
import { photoName, photoSources } from "../../src/content/photos.ts";

async function withDir(fn) {
  const dir = await mkdtemp(join(tmpdir(), "photos-test-"));
  try {
    return await fn(dir);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

const solid = (width, height) => sharp({ create: { width, height, channels: 3, background: { r: 200, g: 120, b: 60 } } });

test("strips all metadata", () =>
  withDir(async (dir) => {
    const input = join(dir, "boat.jpg");
    await solid(1200, 900)
      .withExif({ IFD0: { Make: "TestCam" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "49/1 53/1 0/1" } })
      .jpeg()
      .toFile(input);
    const before = await sharp(input).metadata();
    assert.ok(before.exif, "fixture should carry EXIF");
    const outputs = await processPhoto(input, join(dir, "out"));
    assert.equal(outputs.length, 2);
    for (const file of outputs) {
      const meta = await sharp(file).metadata();
      assert.equal(meta.exif, undefined, `${file} has EXIF`);
      assert.equal(meta.xmp, undefined, `${file} has XMP`);
      assert.equal(meta.iptc, undefined, `${file} has IPTC`);
    }
  }));

test("rotates by the orientation flag", () =>
  withDir(async (dir) => {
    const input = join(dir, "portrait.jpg");
    // Stored 1600x1200 with orientation 6: shown upright, it is 1200x1600.
    await solid(1600, 1200).withMetadata({ orientation: 6 }).jpeg().toFile(input);
    await processPhoto(input, join(dir, "out"));
    const meta = await sharp(join(dir, "out", "portrait-960.webp")).metadata();
    assert.equal(meta.width, 960);
    assert.equal(meta.height, 1280);
  }));

test("writes 480 and 960 wide WebP files", () =>
  withDir(async (dir) => {
    const input = join(dir, "court.png");
    await solid(1600, 1200).png().toFile(input);
    const outputs = await processPhoto(input, join(dir, "out"));
    assert.deepEqual(
      outputs.map((f) => f.split("/").pop()),
      ["court-480.webp", "court-960.webp"],
    );
    for (const [file, width] of [
      [outputs[0], 480],
      [outputs[1], 960],
    ]) {
      const meta = await sharp(file).metadata();
      assert.equal(meta.format, "webp");
      assert.equal(meta.width, width);
    }
    const small = join(dir, "small.jpg");
    await solid(600, 400).jpeg().toFile(small);
    await processPhoto(small, join(dir, "out"));
    assert.equal((await sharp(join(dir, "out", "small-960.webp")).metadata()).width, 600, "small photos are not enlarged");
  }));

test("names outputs predictably", () => {
  assert.equal(photoName("Sailing Trip.JPG"), "sailing-trip");
  assert.equal(photoName("badminton.jpeg"), "badminton");
  assert.equal(photoName("  Lake -- Day 2!.png"), "lake-day-2");
});

test("names with accents keep their letters", () => {
  assert.equal(photoName("Café Crème.jpg"), "cafe-creme");
});

test("rejects a name with no letters or digits", () =>
  withDir(async (dir) => {
    const input = join(dir, "日本.jpg");
    await solid(600, 400).jpeg().toFile(input);
    await assert.rejects(processPhoto(input, join(dir, "out")), /日本\.jpg: .*no letters or digits/);
  }));

test("an unreadable photo's error names the file", () =>
  withDir(async (dir) => {
    const input = join(dir, "renamed-heic.jpg");
    await writeFile(input, "not really a jpeg");
    await assert.rejects(processPhoto(input, join(dir, "out")), /^Error: renamed-heic\.jpg: /);
  }));

test("two originals with the same output name are refused before writing", () =>
  withDir(async (dir) => {
    const source = join(dir, "in");
    await mkdir(source);
    await solid(600, 400).jpeg().toFile(join(source, "Sailing.JPG"));
    await solid(600, 400).png().toFile(join(source, "sailing.png"));
    await assert.rejects(processAll(source, join(dir, "out")), /Sailing\.JPG and sailing\.png both become "sailing"/);
    assert.equal(existsSync(join(dir, "out")), false, "nothing written");
  }));

test("rejects HEIC with a clear message", () =>
  withDir(async (dir) => {
    await assert.rejects(processPhoto(join(dir, "x.HEIC"), join(dir, "out")), /Export it as JPEG/);
  }));

test("photoSources builds src and srcSet", () => {
  assert.deepEqual(photoSources("sailing"), {
    src: "/photos/sailing-960.webp",
    srcSet: "/photos/sailing-480.webp 480w, /photos/sailing-960.webp 960w",
  });
});

test("every photo named in the content files exists", async () => {
  const photos = [];
  const { home } = await import("../../src/content/home.ts");
  if (home.photo) photos.push(home.photo);
  const { about } = await import("../../src/content/about.ts");
  if (about.photo) photos.push(about.photo);
  for (const interest of about.interests) if (interest.photo) photos.push(interest.photo);
  assert.equal(home.photo?.name, "headshot", "home photo");
  for (const photo of photos) {
    assert.ok(photo.alt.trim(), `photo ${photo.name} has no alt text`);
    for (const width of [480, 960]) {
      const file = new URL(`../../public/photos/${photo.name}-${width}.webp`, import.meta.url);
      assert.ok(existsSync(file), `public/photos/${photo.name}-${width}.webp is missing: run pnpm photos`);
    }
  }
});
