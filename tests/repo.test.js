// Repo checks: the files a release needs are there, the page stays self-contained and secure,
// the main colours are readable, and the version agrees everywhere. Run with `npm test` (Node 22+).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const html = read("index.html");

test("every standard repo file is present", () => {
  const files = [
    "README.md", "CHANGELOG.md", "LICENSE", "SECURITY.md", "CONTRIBUTING.md", ".nojekyll",
    ".github/dependabot.yml", ".github/workflows/checks.yml", ".github/pull_request_template.md",
    "assets/fonts/OFL-righteous.txt", "assets/fonts/OFL-vt323.txt", "assets/fonts/OFL-space-mono.txt",
  ];
  for (const file of files) assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `missing ${file}`);
});

test("the page declares its language, title and a strict content security policy", () => {
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /Content-Security-Policy" content="default-src 'self'/);
});

test("the page loads nothing from other sites and has no inline scripts or styles", () => {
  const loads = [...html.matchAll(/<(?:script|link)[^>]*(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const url of loads) assert.ok(!/^(https?:)?\/\//.test(url), `outside resource: ${url}`);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), "inline script found");
  assert.ok(!/\sstyle="/.test(html), "inline style found");
  for (const css of ["css/base.css", "css/themes/dash.css"]) {
    assert.ok(!/url\(["']?(https?:)?\/\//.test(read(css)), `outside url() in ${css}`);
  }
});

test("no emojis and no em dashes in the page or the docs", () => {
  for (const file of ["index.html", "README.md", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md"]) {
    const text = read(file);
    assert.ok(!text.includes("\u2014"), `em dash in ${file}`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(text.replace(/[\u00a9\u00ae]/g, "")), `emoji in ${file}`);
  }
});

// WCAG 2 contrast ratio between two hex colours
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("the car dashboard look's text colours pass WCAG AA (4.5:1)", () => {
  const css = read("css/themes/dash.css");
  const v = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
  const pairs = [
    ["text", "bg"], ["text", "panel"], ["text", "row"], ["muted", "bg"], ["muted", "panel"],
    ["accent", "bg"], ["accent", "panel"], ["on-accent", "accent"], ["glow", "glass"], ["text", "dial"],
  ];
  for (const [fg, bg] of pairs) {
    const ratio = contrast(v[fg], v[bg]);
    assert.ok(ratio >= 4.5, `${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
  }
});

test("the version in package.json matches the newest CHANGELOG entry", () => {
  const { version } = JSON.parse(read("package.json"));
  const newest = read("CHANGELOG.md").match(/^## v(\d+\.\d+\.\d+)/m)?.[1];
  assert.equal(newest, version);
});
