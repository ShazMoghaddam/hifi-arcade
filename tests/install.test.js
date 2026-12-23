// Installing and offline play: the manifest, the icons, and the service worker's file list.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (path) => readFileSync(join(root, path), "utf8");
const sw = read("sw.js");
const manifest = JSON.parse(read("manifest.webmanifest"));

function walk(dir) {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(join(root, path)).isDirectory() ? walk(path) : [path];
  });
}

// Width and height from a PNG's header
function pngSize(path) {
  const b = readFileSync(join(root, path));
  assert.equal(b.toString("ascii", 1, 4), "PNG", `${path} is not a PNG`);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

test("the service worker saves every file the app needs, and nothing that isn't there", () => {
  const listed = [...sw.matchAll(/^\s+"([^"]+)",$/gm)].map((m) => m[1]).filter((f) => f !== "./");
  const app = ["index.html", "manifest.webmanifest", ...["css", "js", "assets"].flatMap(walk)]
    .filter((f) => !f.endsWith(".txt"))
    .sort();
  assert.deepEqual([...listed].sort(), app);
  for (const f of listed) assert.ok(existsSync(join(root, f)), `${f} is listed but missing`);
});

test("each release gets its own offline cache, named after the version in package.json", () => {
  const { version } = JSON.parse(read("package.json"));
  assert.match(sw, new RegExp(`const VERSION = "${version.replaceAll(".", "\\.")}";`));
});

test("the manifest installs full screen, with icons of the right sizes, including maskable ones", () => {
  assert.equal(manifest.name, "Hi-Fi Arcade");
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.display, "fullscreen");
  for (const icon of manifest.icons) {
    const [w, h] = pngSize(icon.src);
    assert.equal(`${w}x${h}`, icon.sizes, icon.src);
  }
  for (const purpose of ["any", "maskable"]) {
    for (const size of ["192x192", "512x512"]) {
      assert.ok(manifest.icons.some((i) => i.purpose === purpose && i.sizes === size), `${purpose} ${size}`);
    }
  }
  assert.deepEqual(pngSize("assets/icons/apple-touch-icon.png"), [180, 180]);
});

test("the page links the manifest and the iPhone home-screen icon", () => {
  const html = read("index.html");
  assert.match(html, /<link rel="manifest" href="manifest.webmanifest">/);
  assert.match(html, /<link rel="apple-touch-icon" href="assets\/icons\/apple-touch-icon.png">/);
});
