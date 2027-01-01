import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { soloHtml } from "./helpers.js";

const source = soloHtml.slice(soloHtml.indexOf("function burst("), soloHtml.indexOf("\nfunction mkGlow"));
const play = (events, over = {}) => {
  const ctx = { calls: [], debris: [], introReducedMotion: false, style: "vintage", shake: 0, flashW: 0, lossT: 0, PY: 536, px: 180,
    timerOn: true, brickMusic: { clearQueue() {} }, vib() {}, setTimeout() {}, ...over };
  ctx.showToast = s => ctx.calls.push("toast " + s);
  ctx.showMsg = s => ctx.calls.push("msg " + s);
  ctx.onRunOver = reason => ctx.calls.push("over " + reason);
  runInNewContext(source + "\nfor (const e of events) react(e);", Object.assign(ctx, { events }));
  return ctx;
};
const lastLife = [{ t: "miss", x: 40, y: 660 }, { t: "life", lives: 0 }, { t: "end", reason: "lives" }];

test("the last life shatters the paddle and announces the loss once", () => {
  const ctx = play(lastLife);
  assert.deepEqual(ctx.calls, ["msg out of lives", "over lives"]);
  assert.ok(ctx.debris.some(d => d.x === 40) && ctx.debris.some(d => d.x === 180));
  assert.equal(ctx.lossT, 1);
});

test("bursts stay within the debris cap and off in reduced motion", () => {
  const misses = Array.from({ length: 40 }, () => ({ t: "miss", x: 40, y: 660 }));
  assert.equal(play(misses).debris.length, 160);
  assert.equal(play(lastLife, { introReducedMotion: true }).debris.length, 0);
});
