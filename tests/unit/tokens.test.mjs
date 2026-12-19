// Checks src/styles/tokens.css: every theme defines every colour token, the
// values match the design spec, the no-JS dark fallback matches the dark theme,
// and the text/background pairs the site uses meet WCAG AA contrast (4.5:1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../src/styles/tokens.css", import.meta.url), "utf8");

const TOKENS = [
  "--paper",
  "--paper-2",
  "--card",
  "--ink",
  "--ink-muted",
  "--hairline",
  "--accent",
  "--highlight",
  "--accent-alt",
  "--on-accent",
];

// Returns the declarations of the first rule whose selector is exactly `selector`.
function block(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = css.match(new RegExp(`(?:^|[\\s}])${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `no ${selector} block in tokens.css`);
  const vars = {};
  for (const [, name, value] of match[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
    vars[name] = value.trim().toLowerCase();
  }
  return vars;
}

const light = block(":root");
const dark = block('[data-theme="dark"]');
const darkFallback = block(":root:not([data-theme])");

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [lo, hi] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (hi + 0.05) / (lo + 0.05);
}

test("light and dark define every token", () => {
  for (const [name, theme] of [["light", light], ["dark", dark], ["dark fallback", darkFallback]]) {
    assert.deepEqual(Object.keys(theme).sort(), [...TOKENS].sort(), `${name} tokens`);
  }
});

test("values match the spec", () => {
  assert.equal(light["--paper"], "#f6f1e6");
  assert.equal(light["--accent"], "#ff6b4a");
  assert.equal(light["--accent-alt"], "#4a7bff");
  assert.equal(dark["--paper"], "#17151f");
  assert.equal(dark["--accent"], "#ff8a4c");
  assert.equal(dark["--accent-alt"], "#ff5c8a");
  assert.equal(dark["--highlight"], "#ffd23f");
});

test("dark fallback equals dark", () => {
  assert.deepEqual(darkFallback, dark);
});

test("contrast meets AA", () => {
  const pairs = [
    ["--ink", "--paper"],
    ["--ink", "--paper-2"],
    ["--ink", "--card"],
    ["--ink-muted", "--paper"],
    ["--ink-muted", "--paper-2"],
    ["--ink-muted", "--card"],
    ["--on-accent", "--accent"],
    ["--on-accent", "--highlight"],
    ["--on-accent", "--accent-alt"],
  ];
  const darkOnly = [
    ["--accent", "--paper"],
    ["--highlight", "--paper"],
    ["--accent-alt", "--paper"],
  ];
  for (const [name, theme, list] of [["light", light, pairs], ["dark", dark, [...pairs, ...darkOnly]]]) {
    for (const [fg, bg] of list) {
      const ratio = contrast(theme[fg], theme[bg]);
      assert.ok(ratio >= 4.5, `${name}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
});
