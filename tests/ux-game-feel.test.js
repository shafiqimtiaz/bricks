import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { soloHtml, multiHtml } from "./helpers.js";
import { withPwa } from "../src/pwa.js";

const leaderboard=readFileSync(new URL("../src/leaderboard.html",import.meta.url),"utf8");
const docs=readFileSync(new URL("../docs/MULTIPLAYER_REDESIGN.md",import.meta.url),"utf8");
const readme=readFileSync(new URL("../README.md",import.meta.url),"utf8");

test("UI and docs contain no board-style labels",()=>{
 for(const content of [soloHtml,multiHtml,leaderboard,readme,docs]){
  assert.doesNotMatch(content,/BOARD STYLE|VISUAL MODE|VISUAL STYLE|SELECT THEME|CHOOSE THEME| · CRT|Clean\s*\/\s*CRT|CRT-Vintage|Vapor themes/i);
 }
 assert.doesNotMatch(soloHtml,/SNAME\[style\]/);
});

test("global scores preserve historical IDs but hide their style suffix",()=>{
 const source=leaderboard.match(/function boardLabel\(key\)\{[\s\S]*?\n\}/)?.[0];
 assert.ok(source,"board label function exists");
 const format=new Function(source+"\nreturn boardLabel;")();
 assert.equal(format("abc123-v4-vintage"),"SEED ABC123");
 assert.equal(format("abc123-v4-clean-a1280"),"SEED ABC123");
 assert.equal(format("abc123-v4-vapor-a360"),"SEED ABC123");
 assert.equal(format("d20261114-v4-vintage"),"DAILY 1114");
 assert.doesNotMatch(format("abc123-v4-vintage"),/vintage|CRT/i);
});

test("keyboard menus acquire and restore focus without moving the game",()=>{
 assert.match(soloHtml,/querySelector\('a,button'\)\?\.focus\(\)/);
 assert.match(multiHtml,/querySelector\("a,button"\)\?\.focus\(\)/);
 for(const html of [soloHtml,multiHtml]){
  assert.match(html,/closeMenu\(true\)/);
  assert.match(html,/restoreFocus===true/);
  assert.match(html,/if\(expanded\)|if\(opened\)/);
 }
 assert.match(multiHtml,/!\$\("hudMenu"\)\.hidden\)return;/);
 assert.match(multiHtml,/\$\("hudMenu"\)\.hidden\)\{event\.preventDefault\(\);launch\(\);\}/);
 assert.match(soloHtml,/P\('nameModal'\)\.addEventListener\('keydown'/);
});

test("game-feel feedback stays visual-only and reduces motion on request",()=>{
 assert.doesNotMatch(soloHtml,/Math\.random\(\)\s*-\s*\.5\)\s*\*\s*shake/);
 assert.match(soloHtml,/Math\.sin\(t \* 29\)/);
 assert.match(soloHtml,/prefers-reduced-motion: reduce/);
 assert.match(multiHtml,/prefers-reduced-motion: reduce/);
 assert.match(soloHtml,/#crt,#crt::after\{animation:none\}/);
});

test("liminal rankings and menus keep essential actions with no arcade decorations",()=>{
 for(const id of ["bestTime","bestScore","fastest","players","mine","refresh","more","rows"]){
  assert.match(leaderboard,new RegExp('id="'+id+'"'));
 }
 assert.doesNotMatch(leaderboard,/class="(?:cabinet|podium|pixel-stripe|art|subcopy|metric-hint)"/);
 assert.match(leaderboard,/touchstart/);
 assert.match(leaderboard,/touchend/);
 assert.match(leaderboard,/aria-pressed="true">TIME/);
 assert.match(leaderboard,/role="status" aria-live="polite"/);
 for(const html of [soloHtml,multiHtml]){
  assert.match(html,/id="hudMenu" hidden/);
  assert.match(html,/aria-label="Open menu"/);
  assert.match(html,/aria-pressed="true">SOUND ON/);
  assert.match(html,/setAttribute\(['"]aria-label['"],(?:opened|expanded)\?['"]Close menu['"]:['"]Open menu['"]\)/);
  assert.match(html,/#hud(?: #hudMenu)?\[hidden\]\{display:none!important\}|#hudMenu\[hidden\]\{display:none!important\}/);
 }
 assert.match(soloHtml,/e.target.id!=='soundToggle'&&e.target.id!=='sensitivityToggle'&&e.target.id!=='soloMode'/);
 assert.match(soloHtml,/P\('soloMode'\)\.textContent = soloMode === 'infinite' \? 'INFINITE' : 'CLASSIC'/);
});


test("all game screens use pixel type and the same curved CRT glass",()=>{
 for(const page of [soloHtml,multiHtml,leaderboard]){
  const html=withPwa(page);
  assert.match(html,/html,body,body \*\{font-family:var\(--bricks-font\)!important\}/);
  assert.match(html,/<div id="crt" aria-hidden="true"><\/div>/);
  assert.match(html,/#crt\{[\s\S]*?z-index:60;pointer-events:none;/);
  assert.match(html,/border-radius:var\(--bricks-crt-radius\);opacity:1/);
  assert.match(html,/#crt::before\{/);
  assert.match(html,/crtGlassRoll 13s linear infinite/);
  assert.match(html,/@media\(prefers-reduced-motion:reduce\)\{#crt\{display:block!important;animation:none!important\}/);
 }
 assert.match(leaderboard,/:root\{color-scheme:dark;font-family:'Press Start 2P'/);
 assert.match(soloHtml,/#nameInput\{font-size:10px;line-height:1.7/);
 assert.match(multiHtml,/#panel \.lobbyHero \.byline\{font-size:calc\(var\(--u\)\*2.35\);font-style:italic/);
});

test("serve prompt tells the player how to aim and launch",()=>{
 for(const hint of ['TAP TO LAUNCH','DRAG TO MOVE','DRAG ABOVE TO AIM'])assert.ok(soloHtml.includes(`'${hint}'`));
 assert.match(multiHtml,/DRAG AIM · TAP LAUNCH/);
});

test("Infinite proximity cue and capped effects do not alter gameplay rules",()=>{
 assert.match(soloHtml,/E\.crushGap\(S, 0\) <= 3 \* S\.CS/);
 assert.match(multiHtml,/me\?\.danger/);
 assert.match(soloHtml,/debris\.length < 160/);
 assert.match(soloHtml,/balls\.length < 24/);
 assert.match(soloHtml,/introReducedMotion \? 0/);
});
