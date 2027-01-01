import assert from "node:assert/strict";
import test from "node:test";
import { brickEngine } from "../src/engine.js";
import { arenaLayout } from "../src/game-core.js";
import { soloHtml } from "./helpers.js";

const arena = arenaLayout(9 / 16), N = arena.cols * arena.rows;

// `left` bricks along the top of a 400-brick board, with one ball ready to drop on the paddle.
function aboutToReturn(left, options = {}) {
  const E = brickEngine(() => .5);
  const hp = "1".repeat(left).padEnd(N, "0");
  const board = { hp, colors: hp, powerups: "0".repeat(N), remaining: left, total: 400 };
  const S = E.create({ arena, board, mode: "solo", set: "vintage", players: [{ id: "me", seat: 0 }], ...options });
  E.launch(S, "me");
  const drop = () => { Object.assign(S.balls[0], { x: S.players[0].c, y: E.PY - 20, vx: 0, vy: S.speed }); };
  const run = frames => { const ev = []; for (let i = 0; i < frames; i++) ev.push(...E.step(S, 1 / 60)); return ev; };
  return { S, drop, run };
}

test("Classic's last 15% makes each paddle return clear exactly the columns above the paddle", () => {
  const { S, drop, run } = aboutToReturn(arena.cols);
  assert.equal(run(1).filter(e => e.t === "finale").length, 1);
  drop();
  const ev = run(8), p = S.players[0];
  assert.equal(ev.filter(e => e.t === "paddle").length, 1);
  assert.ok(ev.some(e => e.t === "beam"));
  assert.ok(!ev.some(e => e.t === "finale"), "announced once");
  for (let c = 0; c < arena.cols; c++) {
    const x0 = S.GX + c * S.CS, over = x0 + S.CS > p.c - p.pw / 2 && x0 < p.c + p.pw / 2;
    assert.equal(S.hp[c], over ? 0 : 1, "column " + c);
  }
});

test("returns fire nothing before the last 15%, in Infinite or in multiplayer", () => {
  for (const [name, left, options] of [
    ["61 of 400 left", 61, {}],
    ["Infinite", 40, { infinite: true }],
    ["Coop", 40, { mode: "coop" }]
  ]) {
    const { S, drop, run } = aboutToReturn(left, options);
    run(1); drop();
    const ev = run(8);
    assert.ok(ev.some(e => e.t === "paddle"), name);
    assert.ok(!ev.some(e => e.t === "finale" || e.t === "beam"), name);
    assert.equal(S.remaining, left, name);
  }
});

test("a return that clears the last brick wins", () => {
  const { S, drop, run } = aboutToReturn(1);
  run(1);
  S.players[0].target = S.players[0].c = S.players[0].pw / 2;
  drop();
  const ev = run(8);
  assert.equal(S.status, "clear");
  assert.ok(ev.some(e => e.t === "end" && e.reason === "cleared"));
});

test("beams are drawn under fully opaque balls", () => {
  const beams = soloHtml.indexOf("const bm = beams[k]"), balls = soloHtml.indexOf("for (const b of balls) { ctx.moveTo");
  assert.ok(beams > 0 && beams < balls);
  assert.match(soloHtml.slice(beams, balls), /ctx\.globalAlpha = 1;/);
});
