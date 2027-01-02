import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { soloHtml, soloWorker } from "./helpers.js";

const api = new Function(soloWorker.slice(soloWorker.indexOf("function json("), soloWorker.indexOf("export default")) + "\nreturn api;")();
const id = n => "123e4567-e89b-12d3-a456-" + String(n).padStart(12, "0");

// The D1 calls the Worker makes, over an in-memory SQLite database with the real schema.
function database() {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of ["../schema.sql", "../migrations/0002_leaderboard_scores.sql"]) sqlite.exec(readFileSync(new URL(file, import.meta.url), "utf8"));
  const prepare = (sql, args = []) => ({
    bind: (...next) => prepare(sql, next),
    all: async () => ({ results: sqlite.prepare(sql).all(...args) }),
    first: async () => sqlite.prepare(sql).get(...args) ?? null,
    run: async () => sqlite.prepare(sql).run(...args),
  });
  return { prepare, withSession() { return this; } };
}

test("the daily ranking holds one board's scores and the player's own place", async () => {
  const DB = database(), daily = "d20270101-v4-vintage";
  const post = (key, n, score) => {
    const url = new URL("https://game.example/api/leaderboard");
    return api(new Request(url, { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ metric: "score", key, playerId: id(n), name: "Player " + n, score, bricksBroken: 5, bestCombo: 2 }) }), { DB }, url);
  };
  const get = async query => {
    const url = new URL("https://game.example/api/leaderboard?scope=world&metric=score&playerId=" + id(1) + query);
    const response = await api(new Request(url), { DB }, url);
    return { status: response.status, ...await response.json() };
  };
  for (let n = 1; n <= 60; n++) assert.equal((await post(daily, n, n * 10)).status, 201);
  await post("abc123-v4-vintage", 1, 99999);
  await post("d20261231-v4-vintage", 1, 88888);

  const ranking = await get("&key=" + daily);
  assert.deepEqual(ranking.entries.slice(0, 2).map(row => row.score), [600, 590]);
  assert.equal(ranking.totalPlayers, 60);
  assert.equal(ranking.personal.score, 10);
  assert.equal(ranking.personal.rank, 60);

  const world = await get("");
  assert.equal(world.entries[0].score, 99999);
  assert.equal(world.personal.score, 99999);
  assert.equal(world.personal.rank, undefined);
  assert.equal((await get("&key=*")).status, 400);
});

test("the daily is one Classic board at one size on every screen", () => {
  assert.match(soloHtml, /const base = isDaily\(\)\?arenaLayout\(\):/);
  assert.match(soloHtml, /function startBoard\(\)\{[^}]*if \(isDaily\(\)\) setSoloMode\('solo'\);\s*brickMusic/);
});
