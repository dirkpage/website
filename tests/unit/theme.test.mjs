// Tests the light/dark theme helpers and the inline script that sets
// html[data-theme] before first paint.
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readSavedTheme, saveTheme, themeInitScript, THEME_STORAGE_KEY } from "../../src/lib/theme.ts";

const storageWith = (value) => ({ getItem: (key) => (key === THEME_STORAGE_KEY ? value : null) });
const throwingStorage = {
  getItem() {
    throw new Error("blocked");
  },
  setItem() {
    throw new Error("blocked");
  },
};

test("readSavedTheme returns saved light/dark", () => {
  assert.equal(readSavedTheme(storageWith("light")), "light");
  assert.equal(readSavedTheme(storageWith("dark")), "dark");
});

test('readSavedTheme returns null for "blue"', () => {
  assert.equal(readSavedTheme(storageWith("blue")), null);
});

test("readSavedTheme returns null when getItem throws", () => {
  assert.equal(readSavedTheme(throwingStorage), null);
});

test("readSavedTheme returns null for undefined storage", () => {
  assert.equal(readSavedTheme(undefined), null);
});

test("saveTheme writes the key and swallows storage errors", () => {
  const written = {};
  saveTheme({ setItem: (k, v) => (written[k] = v) }, "dark");
  assert.deepEqual(written, { [THEME_STORAGE_KEY]: "dark" });
  assert.doesNotThrow(() => saveTheme(throwingStorage, "light"));
});

// Runs themeInitScript against stub browser globals and returns what it touched.
function runInit({ saved = null, systemDark = false, storage } = {}) {
  const listeners = [];
  const media = { matches: systemDark, addEventListener: (type, fn) => type === "change" && listeners.push(fn) };
  const dataset = {};
  const context = {
    document: { documentElement: { dataset } },
    localStorage: storage ?? storageWith(saved),
    window: { matchMedia: () => media },
  };
  vm.runInNewContext(themeInitScript, context);
  return {
    dataset,
    setSaved: (value) => (context.localStorage = storageWith(value)),
    systemChange: (dark) => {
      media.matches = dark;
      listeners.forEach((fn) => fn());
    },
  };
}

test("init script follows system when nothing saved", () => {
  assert.equal(runInit({ systemDark: true }).dataset.theme, "dark");
  assert.equal(runInit({ systemDark: false }).dataset.theme, "light");
});

test("init script prefers saved choice", () => {
  assert.equal(runInit({ saved: "light", systemDark: true }).dataset.theme, "light");
});

test("init script ignores a junk saved value", () => {
  assert.equal(runInit({ saved: "blue", systemDark: true }).dataset.theme, "dark");
});

test("init script survives throwing storage", () => {
  assert.equal(runInit({ storage: throwingStorage, systemDark: true }).dataset.theme, "dark");
});

test("init script follows live system change only without a saved choice", () => {
  const unsaved = runInit({ systemDark: false });
  unsaved.systemChange(true);
  assert.equal(unsaved.dataset.theme, "dark");

  const saved = runInit({ saved: "light", systemDark: false });
  saved.systemChange(true);
  assert.equal(saved.dataset.theme, "light");
});

test("browserStorage returns undefined when reading localStorage throws", async () => {
  const { browserStorage } = await import("../../src/lib/theme.ts");
  const had = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {};
  Object.defineProperty(fakeWindow, "localStorage", {
    get() {
      throw new Error("SecurityError");
    },
  });
  globalThis.window = fakeWindow;
  try {
    assert.equal(browserStorage(), undefined);
  } finally {
    if (had) Object.defineProperty(globalThis, "window", had);
    else delete globalThis.window;
  }
});

test("browserStorage returns window.localStorage when it is readable", async () => {
  const { browserStorage } = await import("../../src/lib/theme.ts");
  const storage = { getItem() {}, setItem() {} };
  globalThis.window = { localStorage: storage };
  try {
    assert.equal(browserStorage(), storage);
  } finally {
    delete globalThis.window;
  }
});
