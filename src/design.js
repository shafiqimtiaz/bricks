// Shared visual tokens and CRT glass for Solo, Multiplayer, and High Scores.
// Adjust global appearance here; keep screen-specific layouts in their HTML.
export const designCss = `:root{
 --bricks-font:'Press Start 2P',ui-monospace,monospace;
 --bricks-bg:#030504;
 --bricks-ink:#d7e0dc;
 --bricks-quiet:#84958e;
 --bricks-dim:#71837c;
 --bricks-line:#33423c;
 --bricks-accent:#b8d9c9;
 --bricks-panel:#070b0aec;
 --bricks-panel-border:#52665977;
 --bricks-menu-ink:#c0d0c6;
 --bricks-warn:#e8a594;
 --bricks-life:#ff7a6b;
 --bricks-small:clamp(8px,.95vh,10px);
 --bricks-text:clamp(9px,1.15vh,12px);
 --bricks-title:clamp(13px,1.7vh,18px);
 --bricks-figure:clamp(18px,2.6vh,28px);
 --bricks-radius:2px;
 --bricks-crt-radius:4% / 3%;
}

/* Shared CRT glass: text and overlays are part of the same display. */
html,body,body *{font-family:var(--bricks-font)!important}
#crt{
 display:block;position:fixed;inset:0;z-index:60;pointer-events:none;
 border-radius:var(--bricks-crt-radius);opacity:1;
 background:
  repeating-linear-gradient(0deg,rgba(0,0,0,.27) 0 1px,transparent 1px 4px),
  repeating-linear-gradient(90deg,rgba(255,92,82,.016) 0 1px,rgba(86,255,168,.014) 1px 2px,rgba(88,138,255,.016) 2px 3px),
  radial-gradient(ellipse 82% 74% at 50% 46%,transparent 43%,rgba(0,0,0,.14) 70%,rgba(0,0,0,.66) 100%);
 box-shadow:inset 0 0 0 1px #c2f1d20f,inset 0 0 30px #0007,inset 0 0 105px 12px #0008;
 mix-blend-mode:normal;
 animation:crtGlassFlicker 8s steps(16,end) infinite;
}
#crt::before{
 content:'';position:absolute;inset:0;border-radius:inherit;
 background:radial-gradient(ellipse 78% 55% at 50% -10%,#c9fbe010,transparent 88%);
 box-shadow:inset 0 2px 10px #cfffe00b,inset 0 -5px 25px #0005;
}
#crt::after{
 content:'';position:absolute;inset:0 0 auto;height:19%;
 background:linear-gradient(to bottom,transparent 42%,#d2f9e30b 50%,transparent 58%);
 transform:translateY(-107%) skewY(-.18deg);
 animation:crtGlassRoll 13s linear infinite;
}
@keyframes crtGlassFlicker{0%,19%,22%,100%{opacity:1}20%{opacity:.94}21%{opacity:.98}}
/* Slides by transform: moving the background instead repaints the whole screen every frame. */
@keyframes crtGlassRoll{to{transform:translateY(533%) skewY(-.18deg)}}
@media(prefers-reduced-motion:reduce){#crt{display:block!important;animation:none!important}#crt::after{animation:none!important}}

/* Shared screens: the stage, top bar, menu, panel, buttons, fields, dialog and toast look the same everywhere. */
[hidden]{display:none!important}
#wrap{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:3.5% / 2%;box-shadow:0 0 60px #96ffbe12}
#wrap canvas{position:absolute;inset:0;display:block;width:100%;height:100%;border-radius:inherit;touch-action:none}
#wrap.aiming canvas{cursor:crosshair}
#g{visibility:hidden}

#panel button,#hud>button,.dialog button,.button{
 display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;
 min-width:0;min-height:44px;padding:8px 12px;border:1px solid var(--bricks-line);border-radius:var(--bricks-radius);
 background:#0c1410;color:var(--bricks-menu-ink);font-size:var(--bricks-text);line-height:1.5;text-align:center;text-decoration:none;
 cursor:pointer;pointer-events:auto
}
#panel button:hover:not(:disabled),#hud>button:hover,.dialog button:hover,.button:hover{border-color:var(--bricks-accent);color:var(--bricks-accent)}
#panel button.primary,.dialog button.primary,.button.primary{background:var(--bricks-accent);border-color:var(--bricks-accent);color:#0b1510}
#panel button.primary:hover:not(:disabled),.dialog button.primary:hover,.button.primary:hover{background:#d3ece0;color:#0b1510}
#panel button:disabled{opacity:.4;cursor:default}
:is(#panel,#hud,.dialog) :is(a,button,input,select):focus-visible,.button:focus-visible{outline:2px solid var(--bricks-accent);outline-offset:2px}
#panel input,.dialog input{
 display:block;box-sizing:border-box;width:100%;min-width:0;min-height:44px;padding:8px 12px;
 border:1px solid var(--bricks-line);border-radius:var(--bricks-radius);background:#0c1410;color:var(--bricks-ink);font-size:var(--bricks-text)
}
#panel input::placeholder,.dialog input::placeholder{color:var(--bricks-dim)}
/* 16px stops iOS zooming the page when a field is focused. */
@media(pointer:coarse){#panel input,.dialog input{font-size:16px}}
#panel label,.dialog label{color:var(--bricks-quiet);font-size:var(--bricks-small);line-height:1.6;text-align:left}
.error{min-height:1.6em;margin:0;color:var(--bricks-warn);font-size:var(--bricks-small);line-height:1.6}
.tabs{display:flex;border-bottom:1px solid var(--bricks-line)}
#panel .tabs>*{
 flex:1;display:flex;align-items:center;justify-content:center;min-height:44px;padding:0 4px;
 border:0;border-bottom:2px solid transparent;border-radius:0;background:none;
 color:var(--bricks-quiet);font-size:var(--bricks-text);text-decoration:none
}
#panel .tabs>:is(.on,[aria-current="page"]){border-bottom-color:var(--bricks-accent);color:var(--bricks-ink);opacity:1}

#hud{
 /* The bar spans the screen, not the court, so it clears the paddles when the court is square. */
 position:absolute;left:calc(50% - 50vw + 10px);right:calc(50% - 50vw + 10px);top:calc(50% - 50vh + 10px);top:calc(50% - 50dvh + 10px);z-index:6;display:flex;align-items:center;gap:8px;box-sizing:border-box;
 padding:6px 8px;color:var(--bricks-menu-ink);font-size:var(--bricks-small);line-height:1.5;
 font-variant-numeric:tabular-nums;white-space:nowrap;pointer-events:none
}
#hud>button{min-width:44px;background:#080e0cdd;font-size:var(--bricks-small)}
.pips{display:flex;align-items:center;gap:3px}
.pips i,.life i{display:inline-block;width:8px;height:5px;border-radius:1px;background:var(--bricks-life);box-shadow:0 0 5px #ff7a6b99}
.pips i.off{background:#ffffff1f;box-shadow:none}
.life i{margin-right:3px;background:currentColor;box-shadow:none;vertical-align:1px}

#hudMenu{
 position:absolute;left:50%;top:calc(100% + 4px);transform:translateX(-50%);z-index:10;
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));box-sizing:border-box;width:min(86vw,340px);max-height:min(75vh,540px);overflow-y:auto;overscroll-behavior:contain;
 padding:10px 14px 14px;border:1px solid var(--bricks-panel-border);border-radius:var(--bricks-radius);
 background:#070b09f2;box-shadow:0 14px 36px #000c;pointer-events:auto
}
.menuIdentity{grid-column:1/-1;color:var(--bricks-ink);font-size:var(--bricks-title);line-height:1.8}
.menuStatus{grid-column:1/-1;padding:2px 0 12px;border-bottom:1px solid var(--bricks-line);color:var(--bricks-quiet);white-space:normal;line-height:1.7}
#hudMenu>:is(a,button){
 display:flex;align-items:center;justify-content:center;min-width:0;min-height:44px;padding:6px 4px;
 border:0;border-bottom:1px solid #ffffff12;border-radius:0;background:none;
 color:var(--bricks-menu-ink);font-size:var(--bricks-text);line-height:1.5;text-align:center;text-decoration:none;white-space:normal;cursor:pointer
}
#hudMenu>:is(a,button):hover{background:#c4dac60a;color:var(--bricks-accent)}
.wide{grid-column:1/-1}
.musicControl{grid-column:1/-1;display:grid;gap:8px;min-width:0;padding:12px 0;border-bottom:1px solid var(--bricks-line)}
.musicLabel{color:var(--bricks-quiet)}
.musicRow{display:grid;grid-template-columns:minmax(0,1fr) 76px;gap:8px}
.musicRow :is(select,button){
 box-sizing:border-box;min-width:0;min-height:44px;border:1px solid var(--bricks-line);border-radius:var(--bricks-radius);
 background-color:#0c1410;color:var(--bricks-menu-ink);font-size:var(--bricks-small);cursor:pointer
}
.musicRow select{
 appearance:none;width:100%;padding:0 26px 0 10px;text-overflow:ellipsis;white-space:nowrap;
 background-image:linear-gradient(45deg,transparent 50%,var(--bricks-quiet) 50%),linear-gradient(135deg,var(--bricks-quiet) 50%,transparent 50%);
 background-position:calc(100% - 17px) 50%,calc(100% - 12px) 50%;background-size:5px 5px;background-repeat:no-repeat
}
.musicRow :is(select,button):hover{border-color:var(--bricks-accent)}
#songStatus{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#songStatus[data-notice]{position:static;width:auto;height:auto;overflow:visible;clip-path:none;white-space:normal;overflow-wrap:anywhere;color:var(--bricks-warn);line-height:1.7}

#panel,.dialog{
 position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:4;box-sizing:border-box;
 display:flex;flex-direction:column;gap:12px;padding:18px 16px;border:1px solid var(--bricks-panel-border);border-radius:var(--bricks-radius);
 background:var(--bricks-panel);box-shadow:0 22px 70px #000e;color:var(--bricks-menu-ink);font-size:var(--bricks-text);line-height:1.6;text-align:center;text-transform:uppercase
}
#panel{width:min(92vw,430px);max-height:calc(100vh - 140px);max-height:calc(100dvh - 140px);overflow-y:auto;scrollbar-width:thin}
@media(max-height:500px){#panel{max-height:calc(100vh - 20px);max-height:calc(100dvh - 20px)}}
#panel :is(h1,h2,p){margin:0;font-weight:400}
.title{color:var(--bricks-accent);font-size:var(--bricks-text)}
.figure{color:var(--bricks-ink);font-size:var(--bricks-figure);line-height:1.4;text-shadow:0 0 24px #c9dfd122;overflow-wrap:anywhere}
.note{color:var(--bricks-quiet);font-size:var(--bricks-small);line-height:1.8;text-wrap:balance}
.asTyped{text-transform:none}
.actions{display:flex;flex-wrap:wrap;gap:8px}
.actions>button{flex:1 1 30%}
.dialog{position:fixed;z-index:20;width:min(360px,92vw);box-shadow:0 0 0 200vmax #000c}
.dialog label{color:var(--bricks-accent);font-size:var(--bricks-text)}
#toast{
 position:absolute;left:50%;top:16%;transform:translateX(-50%);z-index:8;box-sizing:border-box;width:max-content;max-width:90%;padding:8px 12px;
 border:1px solid var(--bricks-line);border-radius:var(--bricks-radius);background:#05080ae6;color:var(--bricks-ink);font-size:var(--bricks-text);line-height:1.6;
 text-align:center;overflow-wrap:anywhere;opacity:0;pointer-events:none;transition:opacity .2s
}
#toast.visible{opacity:1}
@media(prefers-reduced-motion:reduce){#toast{transition:none}}
`;

export function withDesign(html){
 if(html.includes('id="bricks-design"'))return html;
 return html.replace('</head>', '<style id="bricks-design">'+designCss+'</style></head>');
}
