import assert from "node:assert/strict";
import test from "node:test";
import { brickEngine } from "../src/engine.js";
import { random, arenaLayout, bricks, infiniteOpeningBoard } from "../src/game-core.js";
import { soloHtml } from "./helpers.js";

function open(seed, aspect, infinite) {
  const base = arenaLayout(aspect);
  const arena = infinite ? { ...base, rows: Math.max(base.rows, Math.ceil((526 - base.gridY) / base.cell)) } : base;
  const board = infinite ? infiniteOpeningBoard(seed, arena) : bricks(seed, 1, arena);
  const E = brickEngine(random(7));
  return { E, S: E.create({ arena, board, mode: "solo", set: "vintage", infinite, players: [{ id: "me", seat: 0 }] }) };
}

test("a first tap with no other input catches a starter power-up within eight seconds on nearly every board", () => {
  for (const aspect of [390 / 844, 1440 / 900]) for (const infinite of [false, true]) {
    let caught = 0;
    for (let n = 0; n < 40; n++) {
      const { E, S } = open("first" + n, aspect, infinite);
      E.launch(S, "me");
      for (let f = 0; f < 480; f++) if (E.step(S, 1 / 60).some(e => e.t === "power" && e.id === "mitosis")) { caught++; break; }
    }
    assert.ok(caught >= 36, `${caught}/40 at ${aspect.toFixed(2)} ${infinite ? "Infinite" : "Classic"}`);
  }
});

test("an idle player gets the opening reward but still loses the run", () => {
  const { E, S } = open("idle", 390 / 844, false);
  E.launch(S, "me");
  let t = 0;
  while (!(S.players[0].fx.mitosis > 0) && t < 5) { E.step(S, 1 / 60); t += 1 / 60; }
  assert.ok(t < 5);
  for (let f = 0; f < 60 * 120 && S.status === "play"; f++) { E.launch(S, "me"); E.step(S, 1 / 60); }
  assert.equal(S.result?.reason, "allout");
});

test("a board without starters, and multiplayer, still open at the centre with SLOW-MO starters", () => {
  const E = brickEngine(() => .5), arena = arenaLayout(9 / 16), board = bricks("plain", 1, arena);
  const none = E.create({ arena, board: { ...board, powerups: "0".repeat(board.hp.length) }, mode: "solo", players: [{ id: "me", seat: 0 }] });
  const coop = E.create({ arena, board, mode: "coop", players: [{ id: "me", seat: 0 }] });
  for (const S of [none, coop]) assert.equal(S.players[0].c, arena.width / 2);
  assert.equal(E.puDef("vintage", 11, "coop").id, "slow");
});

test("with the ball in play a drag anywhere on the court moves the paddle", () => {
  const start = soloHtml.indexOf("// Touching the lower zone never jumps"), end = soloHtml.indexOf("const keys = {};", start);
  const on = {}, moves = [], aims = [];
  const wrap = { addEventListener: (t, f) => { on[t] = f; }, getBoundingClientRect: () => ({ width: 360 }), setPointerCapture() {} };
  const E = { setPaddle: (_s, _i, x) => moves.push(x), setAim: (_s, _i, a) => aims.push(a) };
  new Function("wrap", "audioInit", "toLogical", "paused", "E", "S", "me", "px", "pw", "W", "PY", "SZONE", "fx", "sensitivity", "state", "launch", "aimAng",
    "let introT=0;" + soloHtml.slice(start, end))(wrap, () => {}, e => [e.clientX, e.clientY], false, E, {}, { target: 180, aim: 0 }, 180, 64, 360, 536, 550, {}, () => 1, "play", () => assert.fail("no launch in play"), 0);
  const e = (x, type = "touch") => ({ pointerId: 1, clientX: x, clientY: 200, pointerType: type, buttons: 0, target: { tagName: "CANVAS" } });
  on.pointerdown(e(100)); on.pointermove(e(130)); on.pointerup(e(130));
  on.pointermove(e(50, "mouse")); on.pointermove(e(70, "mouse"));
  assert.deepEqual(moves, [210, 200]);
  assert.deepEqual(aims, []);
});

test("starter bricks glow on every row, so Infinite shows them too", () => {
  assert.match(soloHtml, /for \(let i = 0; i < N; i\+\+\) if \(pu\[i\] === 11 && hp\[i\]\)/);
});
