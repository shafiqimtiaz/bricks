import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { withPwa } from "../src/pwa.js";

test("every page tells link previews its title, description and image", () => {
  const html = withPwa("<html><head></head><body></body></html>", "Title", "Words");
  assert.match(html, /property="og:title" content="Title"/);
  assert.match(html, /property="og:description" content="Words"/);
  assert.match(html, /property="og:image" content="https:\/\/bricks\.shafq\.dev\/preview\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
});

test("the preview image has the size the page declares", () => {
  const png = readFileSync(new URL("../public/preview.png", import.meta.url));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  assert.ok(png.length < 300000, "chat apps skip heavy previews");
});

test("a challenge link names the score, and nothing else from the URL reaches the page", () => {
  const source = readFileSync(new URL("../src/index.js", import.meta.url), "utf8").match(/function challengePreview[\s\S]*?\n\}/)[0];
  const preview = new Function(source + "\nreturn challengePreview;")();
  const at = q => preview(new URL("https://bricks.shafq.dev/?" + q));
  assert.equal(at("beat=12340")[0], "Can you beat 12,340 in BRICKS?");
  for (const q of ["", "beat=", "beat=-5", "beat=1.5", 'beat="><script>']) assert.deepEqual(at(q), []);
});
