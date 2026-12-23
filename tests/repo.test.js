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
    "assets/fonts/OFL-michroma.txt", "assets/fonts/OFL-oswald.txt", "assets/fonts/APACHE-yellowtail.txt",
    "assets/fonts/OFL-vt323.txt", "assets/fonts/OFL-space-mono.txt",
  ];
  for (const file of files) assert.ok(existsSync(new URL(`../${file}`, import.meta.url)), `missing ${file}`);
});

test("the page declares its language, title and a strict content security policy", () => {
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /<title>[^<]+<\/title>/);
  assert.match(html, /Content-Security-Policy" content="default-src 'self'/);
});

test("the page loads nothing from other sites and has no inline scripts or styles", () => {
  // rel="canonical" names the page's own address; it loads nothing, so it's the one full URL allowed.
  const loads = [...html.matchAll(/<(?:script|link)(?![^>]*rel="canonical")[^>]*(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  for (const url of loads) assert.ok(!/^(https?:)?\/\//.test(url), `outside resource: ${url}`);
  assert.ok(!/<script(?![^>]*\bsrc=)[^>]*>/.test(html), "inline script found");
  assert.ok(!/\sstyle="/.test(html), "inline style found");
  for (const css of ["css/base.css", "css/themes/dash.css", "css/dash.css", "css/themes/tv.css", "css/tv.css", "css/themes/pocket.css", "css/pocket.css", "css/finish.css"]) {
    assert.ok(!/url\(["']?(https?:)?\/\//.test(read(css)), `outside url() in ${css}`);
  }
});

test("no emojis and no em dashes in the page or the docs", () => {
  for (const file of ["index.html", "README.md", "CHANGELOG.md", "CONTRIBUTING.md", "SECURITY.md", "js/main.js", "js/audio.js", "js/storage.js", "js/engine/screen.js", "js/looks/dash.js", "js/looks/tv.js", "js/tv/channels.js", "js/tv/knob.js", "js/tv/flap.js", "js/games/brick-burst.js", "js/games/moon-hop.js", "js/games/chopper.js", "js/share/card.js", "js/dash/stitch.js", "css/finish.css", "js/looks/pocket.js", "js/pocket/lcd-digits.js", "css/tv.css", "css/themes/tv.css", "css/pocket.css", "css/themes/pocket.css", "js/dash/tuner.js", "js/dash/gauge.js", "js/dash/tape.js", "js/dash/stations.js", "js/dash/dial-math.js", "js/engine/draw.js", "js/engine/input.js", "js/games/lane-runner.js", "js/install.js", "sw.js"]) {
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

const themeVars = (css, selector) => {
  const block = css.slice(css.indexOf(selector)).split("}")[0];
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
};

test("the car dashboard's text colours pass WCAG AA (4.5:1), at night and by day", () => {
  const css = read("css/themes/dash.css");
  const night = themeVars(css, ".theme-dash {");
  const day = { ...night, ...themeVars(css, '.theme-dash[data-lights="day"]') };
  const pairs = [
    ["letter", "vinyl"], ["muted", "vinyl"], ["link", "vinyl"], ["brand-ink", "vinyl"],
    ["hood-ink", "hood"], ["hood-ink", "hood-2"], ["gauge-num", "gauge-face-1"], ["gauge-num", "gauge-face-2"],
    ["gauge-red-num", "gauge-face-1"], ["fascia-ink", "walnut-light"], ["fascia-muted", "walnut-light"], ["fascia-ink", "walnut-dark"], ["dial-ink", "dial-bg"], ["alloy-ink", "alloy-1"], ["alloy-ink", "alloy-2"],
  ];
  for (const [name, v] of [["night", night], ["day", day]]) {
    for (const [fg, bg] of pairs) {
      const ratio = contrast(v[fg], v[bg]);
      assert.ok(ratio >= 4.5, `${name}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("the TV's text colours pass WCAG AA (4.5:1), with the den lamp on and off", () => {
  const css = read("css/themes/tv.css");
  const lit = themeVars(css, ".theme-tv {");
  const dark = { ...lit, ...themeVars(css, '.theme-tv[data-lamp="off"]') };
  // The walnut's lightest and darkest tones, which the cream lettering on the set sits on
  const walnut = { "walnut-light": "#6B4426", "walnut-dark": "#3D2412" };
  const pairs = [
    ["room-ink", "wall"], ["room-ink", "wall-2"], ["room-muted", "wall-2"], ["room-accent", "wall-2"],
    ["muted", "wall-2"], ["link", "wall-2"], ["brand-ink", "wall-2"],
    ["panel-ink", "walnut-light"], ["panel-ink", "walnut-dark"],
    ["knob-ink", "avocado-3"], ["cream-ink", "avocado-3"], ["gold-lit", "avocado-3"],
    ["alloy-ink", "alloy-1"], ["alloy-ink", "alloy-2"], ["flap-ink", "glass"],
  ];
  for (const [name, v] of [["lamp on", { ...lit, ...walnut }], ["lamp off", { ...dark, ...walnut }]]) {
    for (const [fg, bg] of pairs) {
      const ratio = contrast(v[fg], v[bg]);
      assert.ok(ratio >= 4.5, `${name}: ${fg} on ${bg} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("the pocket handheld's text colours pass WCAG AA (4.5:1)", () => {
  const v = themeVars(read("css/themes/pocket.css"), ".theme-pocket {");
  const pairs = [
    ["room-ink", "cord-1"], ["room-ink", "cord-2"], ["room-muted", "cord-1"], ["room-accent", "cord-1"],
    ["stamp", "case"], ["stamp", "case-lo"], ["stamp", "case-well"], ["brand", "case"],
    ["bezel-ink", "bezel"], ["bezel-accent", "bezel"],
    ["lcd-ink", "lcd"], ["lcd-ink", "lcd-lo"],
    ["letter", "vinyl"], ["muted", "vinyl"], ["link", "vinyl"], ["brand-ink", "vinyl"],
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
