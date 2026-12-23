// The launch kit: link previews, the README artwork and the install screenshots.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const read = (f) => readFileSync(join(root, f), "utf8");
const SITE = "https://shazmoghaddam.github.io/hifi-arcade/";

// Width and height from a JPEG: walk the segments to the first start-of-frame marker.
function jpegSize(path) {
  const b = readFileSync(join(root, path));
  assert.equal(b.readUInt16BE(0), 0xffd8, `${path} is not a JPEG`);
  let i = 2;
  while (i < b.length) {
    const marker = b.readUInt16BE(i);
    if (marker >= 0xffc0 && marker <= 0xffc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  throw new Error(`${path} has no size`);
}

function meta(html, attr, name) {
  const m = html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]+)">`));
  assert.ok(m, `${name} is missing`);
  return m[1];
}

test("link previews show the 1200x630 artwork, by its full address, with alt text", () => {
  const html = read("index.html");
  for (const [attr, name] of [["property", "og:image"], ["name", "twitter:image"]]) {
    const url = meta(html, attr, name);
    assert.ok(url.startsWith(SITE), `${name} must be a full address, as chat apps need`);
    assert.deepEqual(jpegSize(url.slice(SITE.length)), [1200, 630]);
  }
  assert.equal(meta(html, "property", "og:image:width"), "1200");
  assert.equal(meta(html, "property", "og:image:height"), "630");
  assert.equal(meta(html, "name", "twitter:card"), "summary_large_image");
  assert.equal(meta(html, "property", "og:url"), SITE);
  for (const name of ["og:title", "og:description", "og:image:alt"]) meta(html, "property", name);
  assert.equal(meta(html, "property", "og:description"), meta(html, "name", "description"));
});

test("the social preview is the size GitHub asks for, and small enough to upload", () => {
  assert.deepEqual(jpegSize("media/social-preview.jpg"), [1280, 640]);
  assert.ok(readFileSync(join(root, "media/social-preview.jpg")).length < 1_000_000);
});

test("install screenshots exist at their stated sizes, with wide and narrow ones and a label each", () => {
  const { screenshots } = JSON.parse(read("manifest.webmanifest"));
  for (const s of screenshots) {
    assert.ok(existsSync(join(root, s.src)), `${s.src} is missing`);
    assert.equal(jpegSize(s.src).join("x"), s.sizes, s.src);
    assert.ok(s.label, `${s.src} needs a label`);
  }
  for (const form of ["wide", "narrow"]) assert.ok(screenshots.some((s) => s.form_factor === form), form);
});

test("the manifest description names all three looks", () => {
  const { description } = JSON.parse(read("manifest.webmanifest"));
  for (const look of ["car dashboard", "woodgrain TV", "pocket handheld"]) assert.ok(description.includes(look), look);
});
