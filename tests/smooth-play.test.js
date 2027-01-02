import test from "node:test";
import assert from "node:assert/strict";
import { random } from "../src/game-core.js";
import { brickEngine } from "../src/engine.js";
import { loadServer, makeRoom, roomInstance, multiHtml, soloHtml } from "./helpers.js";

const server = loadServer();
const buildSim = new Function("s", "hpArr", "colArr", "E", `const you="p0",{width:W,height:H,gridX:GRID_X,gridY:GRID_Y,cell:GRID_SIZE,cols:GRID_COLS,rows:GRID_ROWS}=s.arena,arena=s.arena,ballSpeed=()=>E.speed;
${multiHtml.slice(multiHtml.indexOf("function buildSim(s){"), multiHtml.indexOf("function accept(s){"))}return buildSim(s);`);

test("between updates a phone bounces balls where the room will, instead of sliding them through bricks", t => {
  t.mock.method(Math, "random", random(5));
  const server = loadServer();
  const room = makeRoom(server, "versus", 2), inst = roomInstance(server, room), S = room.sim, E = brickEngine(random(5));
  E.speed = S.speed;
  for (const p of S.players) server.E.launch(S, p.id);
  const straight = [], glided = [], same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
  for (let n = 0; n < 400 && S.status === "play"; n++) {
    const snap = inst.snapshot(), hp = Uint8Array.from(S.hp), sim = buildSim(snap, hp, S.col, E), balls = [...S.balls], pups = [...S.pups];
    for (let k = 0; k < 3; k++) E.glide(sim, 1 / 60);
    assert.deepEqual(hp, Uint8Array.from(snap.board.hp, Number), "a glide breaks nothing");
    for (const p of S.players) server.E.setPaddle(S, p.id, S.balls.find(b => b.source === p.id)?.x ?? p.c);
    for (let k = 0; k < 3; k++) server.E.step(S, 1 / 60);
    if (!same(S.balls, balls) || S.balls.some(b => b.held)) continue;
    S.balls.forEach((b, i) => {
      const [x, y, vx, vy] = snap.balls[i];
      straight.push(Math.hypot(b.x - x - vx * .05, b.y - y - vy * .05));
      glided.push(Math.hypot(b.x - sim.balls[i].x, b.y - sim.balls[i].y));
    });
    if (same(S.pups, pups)) S.pups.forEach((u, i) => assert.ok(Math.abs(u.y - sim.pups[i].y) < .2, "capsules keep falling"));
  }
  const jumps = a => a.filter(d => d > 3).length / a.length;
  if (process.env.SHOW) console.log(straight.length, "jumps over 3px: straight", jumps(straight).toFixed(3), "glide", jumps(glided).toFixed(3));
  assert.ok(glided.length > 100);
  assert.ok(jumps(straight) > .05, "the old straight slide jumped");
  assert.ok(jumps(glided) < jumps(straight) / 4);
});

test("a missed ball keeps travelling past the paddle between updates", () => {
  const S = makeRoom(server, "versus", 2).sim, E = brickEngine(random(5));
  S.players[0].c = 40;
  S.balls = [{ x: 300, y: 530, vx: 0, vy: 300, source: "p0", owner: "p0" }];
  E.glide(S, .05);
  assert.ok(S.balls[0].y > E.PY + 5);
});

test("a late update does not pull the clock back", () => {
  assert.match(multiHtml, /clock=Math\.max\(s\.now-performance\.now\(\),clock-1\)/);
});

test("the CRT pass copies an opaque frame as it is", () => {
  for (const html of [soloHtml, multiHtml]) {
    assert.match(html, /getContext\('2d', \{alpha: false\}\)/);
    assert.match(html, /vec2\(p\.x,-p\.y\)/);
    assert.match(html, /gl\.texSubImage2D\(/);
    assert.doesNotMatch(html, /UNPACK_FLIP_Y_WEBGL/);
  }
});
