import * as THREE from 'three';
import { fit } from './rig.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Hub } from './hub.js';
import { Combat } from './combat.js';
import { Run } from './run.js';
import { HUD } from './hud.js';
import * as ui from './ui.js';
import { save, persist, pay, slots, saveTo, loadFrom, newGame, toFile, fromFile, liberated, missionLock, isDone, world, homeWorld, reach, nextMission } from './save.js';
import { Post, lens } from './post.js';
import { chip, painted } from './planets.js';
import { SHIPS, GUNS, STORY, SHOT, NAMES, LOGS, CHAPTERS, BELT, DEFEND, GRADES, GRADE_PAY, TIPS, upgradeCost, motherCost, shieldCost, reward } from './data.js';
import { input, isTouch, bindTouch, clearInput, press, take, lockMouse, freeMouse } from './input.js';
import { applyLayout, editLayout, resetLayout, setSize } from './layout.js';
import { holdVoices } from './voice.js';
import { portraitSetup } from './portraits.js';
import { MUSIC_BY, bossSoon, bossOver, playMusic, unlockMusic, holdMusic, pauseMusic } from './music.js';
import { teachScale } from './teach.js';
import { unlockAudio, applyVolume, sfx, cine, hush, muffle, engine, made } from './audio.js';
import { scene as subScene, clearSubs, updateSubs } from './subs.js';

const $ = id => document.getElementById(id), hudEl = $('hud'), body = document.body;
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: false, powerPreference: 'high-performance' }); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const post = new Post(renderer, isTouch), pm = new THREE.PMREMGenerator(renderer), env = pm.fromScene(new RoomEnvironment(), .04).texture, camera = new THREE.PerspectiveCamera(60, 1, 1, 16000); let ratio = Math.min(devicePixelRatio || 1, 2); const top = ratio, low = Math.min(top, isTouch ? 1.5 : 1); let easy = 0, crawl = 0;
const hud = new HUD(), hub = new Hub(camera, env, isTouch); portraitSetup(renderer, env); chip.put = t => renderer.initTexture(t); let combat = null, run = null, paused = false, screen = 'home', sel = null, mi = null, shown = save.ship, setBack = 'home', job = null, ended = null, runEnd = null, load = null, envRT = null;
body.classList.toggle('touch', isTouch); bindTouch($('touch')); applyLayout(); document.querySelectorAll('#support button').forEach(b => b.addEventListener(isTouch ? 'pointerdown' : 'click', () => press(b.dataset.press)));
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth, innerHeight, false); post.resize(renderer.domElement.width, renderer.domElement.height); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); hud.resize(); }
addEventListener('resize', resize); resize();

const film = v => { lens.film = v; if (!v) lens.last = null; body.classList.toggle('cine', v); }, live = () => combat || run;
const setPaused = v => { paused = v; body.classList.toggle('held', v); pauseMusic(v); holdVoices(v); input.active = !!live() && !v; clearInput(); if (v) { engine(false); freeMouse(); } else if (live() && !load) lockMouse(); hudEl.classList.toggle('mouse', !isTouch && !v); };
function goHome() { settle(); hush(); muffle(false); body.classList.remove('alarm'); hidePlace(); film(false); clearSubs(); if (save.event && save.story) return attack(); if (!save.story) return prologue(); screen = 'home'; job = null; holdMusic(false); playMusic('hangar'); sel = hub.sel = mi = null; shown = save.ship; if (hub.place !== homeWorld()) hub.arrive(homeWorld()); hub.refreshShips(); hub.go('dock'); ui.clearOverlay(); ui.home(); }
function goMap(p = null, m = null) { screen = 'map'; sel = p; mi = m; if (hub.mode !== 'map') hub.go('map'); if (!p && hub.sel) { hub.mc.copy(world(hub.sel) && hub.nodes.find(n => n.p.id === hub.sel).pos).multiplyScalar(.7).setY(0); } hub.sel = p; ui.map(p, m); }

/* ---------- a sortie: jump, drop, fight, come home ---------- */
let resume = null, owed = null; // a checkpoint to come back to, and the salvage of a lost sortie until you decide
const settle = () => { if (!owed) return; for (const k in owed) save[k] += Math.floor(owed[k] / 2); owed = resume = null; persist(); };
function deploy(j) { resume = null; // j = { planet, mission, index }
  job = j; screen = 'scene'; ui.clearOverlay(); showSkip(); film(true); hub.sel = null; if (isTouch) document.documentElement.requestFullscreen?.().then(() => window.screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {}); hub.refreshShips();
  const orbit = j.mission.kind === 'space', go = () => { hidePlace(); hub.drop(() => startCombat(), orbit); }; if (j.mission.chapter > 1) { hidePlace(); startCombat(); } else if (j.local) go(); else hub.warp(j.planet, go); // the opening runs on without a trip back to the deck
}
// The loading card: builds the battlefield behind it, and shows one tip long enough to read.
let news = [];
let tipN = Math.random() * TIPS.length | 0;
function startCombat() {
  const { planet, mission } = job; ui.clearUI(); film(false); engine(false); screen = 'load'; load = { t: 0 }; tipN = (tipN + 1 + (Math.random() * 5 | 0)) % TIPS.length; const line = !mission.chapter && Math.random() < .35 ? LOGS[Math.random() * LOGS.length | 0] : TIPS[tipN]; $('ld-w').textContent = planet.name; $('ld-m').textContent = mission.name; $('ld-t').textContent = line; const D = $('load'), pc = planet.colors || ['#333', '#666', '#999']; clearTimeout(doors); D.hidden = false; D.className = 'shut'; D.style.setProperty('--pc', pc[1]); sfx('launch', .8); hidePlace();
}
let doors = 0, placeT = 0;
function openDoors() { const D = $('load'); D.className = 'open'; cine('release', .7); clearTimeout(doors); doors = setTimeout(() => { D.hidden = true; D.className = ''; }, 620); }
const hidePlace = () => { clearTimeout(placeT); $('place').className = ''; };
hub.onPlace = p => { if (!job || hub.late || p.belt) return; const [a, b] = $('place').children; a.textContent = p.name; b.textContent = job.mission.name; clearTimeout(placeT); placeT = setTimeout(() => { if (screen !== 'scene') return; $('place').className = 'on'; placeT = setTimeout(hidePlace, 3000); }, 900); };
function loading(dt) {
  if (!job) { load = null; $('load').hidden = true; return; }
  load.t += dt; if (!load.built && load.t > .08) {
    load.built = true; const { planet, mission } = job; hud.reset(); combat = new Combat({ planet, mission, camera, hud, env, lite: isTouch, resume, onEnd: r => { ended = r; } }); resume = null; envRT?.dispose(); envRT = pm.fromScene(combat.world.envScene(), 0, 1, 20000); combat.scene.environment = envRT.texture; post.compile(combat.scene, camera);
    combat.onCine = () => { film(true); showSkip(); hudEl.classList.remove('mouse'); freeMouse(); input.active = false; }; combat.onKill = v => { film(v); if (v) showSkip(); else ui.clearUI(); }; combat.warm = g => { renderer.setRenderTarget(post.main); renderer.compileAsync(g, camera, combat.scene).catch(() => {}); renderer.setRenderTarget(null); }; combat.onBoss = () => playMusic('boss', job.planet.id); combat.onBossSoon = () => bossSoon(job.planet.id); combat.onBossOver = bossOver;
  }
  if (load.built && load.t > 2.6) { load = null; openDoors(); screen = 'combat'; hudEl.hidden = false; applyLayout(); hub.flash = 0; hub.heat = 0; playMusic(job.mission.boss ? 'boss' : job.mission.chapter === 1 ? 'patrol' : 'battle', job.planet.id, job.mission.name); setPaused(false); hud.fxPx(); if (!save.seenHelp && !job.mission.chapter) { save.seenHelp = true; persist(); setPaused(true); ui.help(); } }
}
hud.fxPx = () => (combat || run)?.fx.setScale(renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(33))));
function leave() { lens.clear(); (combat || run)?.dispose(); combat = run = null; hudEl.hidden = true; hudEl.classList.remove('mouse', 'jolt'); input.active = false; freeMouse(); clearInput(); clearSubs(); muffle(false); holdMusic(false); film(false); $('vig').style.opacity = 0; }
// Every objective is done: leaving now, by any door, counts as flying home. Anything less is walking away.
const won = () => !!combat && combat.phase === 'won' && !combat.over;
function claim() { ui.clearUI(); setPaused(false); combat.finish(true); const r = ended; ended = null; if (r) finish(r); }
function finish(r) {
  const j = job, M = j.mission; if ((combat?.cine || combat?.killing)) hub.flash = 1; leave(); const bank = () => { for (const k in r.loot) save[k] += Math.round(r.loot[k]); persist(); };
  if (M.chapter) {
    if (!r.win) { screen = 'result'; resume = r.cp || null; hub.refreshShips(); hub.go('dock'); r.story = true; return ui.result(r, M.name); } if (!save.replay) bank(); save.chapter = M.chapter + 1; if (M.chapter === 4) save.story = 1; persist(); const E = world('earth'), on = () => deploy(chap(M.chapter + 1));
    if (M.chapter === 1) return scenes([next => tell('intro', next), next => hub.warp(E, next)], on); if (M.chapter === 2) return on(); if (M.chapter === 3) return scenes([next => tell('empty', next)], on);
    // aboard, away, hidden, and then the reason for Pluto: the star map opens on it so the first step back is yours
    hub.setMother(); return scenes([next => hub.warp(BELT, next), next => tell('fall', next), next => tell('plan', next)], opened);
  }
  if (r.win) {
    const had = reach();
    const p = j.planet, key = p.id + j.index, was = j.index === undefined || liberated(p), first = j.index !== undefined && !save.done[key], g = Math.max(0, r.bonus.filter(b => b.ok).length - r.tries); r.grade = GRADES[g]; r.pay = Math.round(reward(p, M) * GRADE_PAY[g] * (first ? 1 : .5)); r.loot.credits += r.pay; if (j.index !== undefined && GRADES.indexOf(save.grades[key]) < g) save.grades[key] = r.grade; if (first) { save.done[key] = true; if (M.boss || M.side || M.ace) r.loot.cores += 2; } if (!was && liberated(p)) { r.freed = p.name; if (['titan', 'venus'].includes(p.id)) save.event = true; } if (M.defend && j.local) save.event = false; bank(); hub.setMother(); hub.refreshShips(); { const now = reach(); news = Object.keys(now).filter(k => !had[k] && !(k[0] === 'm' && now['w' + now[k][2]] && !had['w' + now[k][2]])).map(k => now[k]); }
    const steps = []; if (M.collapse) steps.push(next => hub.shatter(p, next)); if (r.freed && STORY[p.id]) steps.push(next => { if (hub.place === homeWorld()) hub.arrive(homeWorld()); tell(p.id, next); }); if (!j.local && hub.place !== homeWorld()) steps.push(next => hub.warp(homeWorld(), next, true)); if (r.freed && p.id === 'mars') steps.push(next => tell('home', next), credits); return scenes(steps, () => { screen = 'result'; playMusic('hangar'); hub.go('dock'); ui.result(r, M.name); });
  }
  if (r.cp) { owed = { ...r.loot }; resume = r.cp; } for (const k in r.loot) r.loot[k] = Math.floor(r.loot[k] / 2); if (!r.cp) bank(); screen = 'result'; playMusic('hangar'); hub.arrive(homeWorld()); hub.refreshShips(); hub.go('dock'); ui.result(r, M.name);
}
function scenes(list, end) { screen = 'scene'; film(true); ui.clearOverlay(); showSkip(); const next = () => { const f = list.shift(); if (f) f(next); else { film(false); end(); } }; next(); }
let telling = null; function tell(key, next) { hub.story(SHOT[key], key === 'routine' || key === 'intro'); telling = () => { telling = null; body.classList.remove('alarm'); clearSubs(); next(); }; subScene(STORY[key], () => telling?.(), k => hub.cue(k)); }
// the names, one at a time, and then the title
function credits(next) { const E = $('end'); let T = []; telling = () => { telling = null; T.forEach(clearTimeout); E.className = 'out'; setTimeout(() => { E.className = ''; E.replaceChildren(); }, 700); next(); }; E.className = 'on'; NAMES.forEach((n, i) => T.push(setTimeout(() => { E.innerHTML = `<p>${n}</p>`; }, 1400 + i * 3100))); T.push(setTimeout(() => { E.innerHTML = `<h1>Project Vanguard</h1><small>Music: ${MUSIC_BY}</small>`; }, 1900 + NAMES.length * 3100), setTimeout(() => telling?.(), 7600 + NAMES.length * 3100)); }
const chap = n => ({ planet: world(CHAPTERS[n - 1].at || 'earth'), mission: CHAPTERS[n - 1], local: true });
function opened() { save.story = 1; save.replay = false; save.chapter = 1; persist(); const N = nextMission(); if (N && N[0].id === 'pluto' && !save.event) { playMusic('hangar'); job = null; if (hub.place !== homeWorld()) hub.arrive(homeWorld()); hub.refreshShips(); return goMap('pluto', N[1]); } goHome(); }
function prologue() { const n = clampChapter(), j = chap(n); playMusic('patrol'); hub.arrive(j.planet); hub.refreshShips(); if (n > 1) return deploy(j); scenes([next => tell('routine', next)], () => deploy(j)); }
const clampChapter = () => Math.min(4, Math.max(1, save.chapter || 1));
function attack() { hub.arrive(homeWorld()); const p = homeWorld(); save.sortieLevel = Math.max(1, ...[1.6, 3.4].filter((_, i) => i === 0 || liberated(world('venus')))); scenes([next => tell(liberated(world('venus')) ? 'attack2' : 'attack', next)], () => deploy({ planet: { ...p, level: save.sortieLevel }, mission: DEFEND, local: true })); }
function startRun() { ui.clearUI(); screen = 'run'; run = new Run({ camera, env, input, lite: isTouch, onEnd: r => { runEnd = r; } }); hub.flash = 1; hudEl.hidden = false; hudEl.classList.add('running'); applyLayout(); playMusic('run'); setPaused(false); hud.fxPx(); }
function endRun(r) { for (const k in r.loot) save[k] += Math.round(r.loot[k]); persist(); leave(); hudEl.classList.remove('running'); screen = 'result'; playMusic('hangar'); hub.go('dock'); ui.runResult(r); }

const cycle = d => { const L = Object.keys(SHIPS).filter(k => save.owned[k]); save.ship = L[(L.indexOf(save.ship) + +d + L.length) % L.length]; persist(); hub.refreshShips(); };
let skipAt = 0; const showSkip = () => { skipAt = performance.now(); ui.skip(); };
const act = {
  home: goHome, map: () => goMap(), fleet: () => { if (hub.mode !== 'map' || hub.dive) return; ui.clearUI(); screen = 'tofleet'; hub.toFleet(() => { screen = 'fleet'; hub.go('fleet'); ui.fleet(hub); }); }, fleetall: () => { hub.look1(null); ui.fleet(hub); }, fship: d => { const L = [null, ...hub.ships()]; hub.look1(L[(L.indexOf(hub.fsel) + +d + L.length) % L.length]); ui.fleet(hub); }, planet: id => goMap(id), brief: i => goMap(sel, +i), zoom: f => hub.zoom(+f), run: startRun, hangar: () => { screen = 'hangar'; shown = save.ship; hub.refreshShips(); hub.go('assembly'); ui.hangar(shown); }, mother: () => { screen = 'mother'; hub.go('carrier'); ui.mother(); },
  deploy: yes => { const p = world(sel), m = p.missions[mi]; if (missionLock(p, mi)) return; if (!yes && ui.risky(p, m)) { sfx('alarm'); return ui.warn(p, m); } deploy({ planet: p, mission: m, index: mi }); }, unwarn: ui.unwarn,
  part: k => ui.part(k, shown), gun: k => ui.gun(k, shown), msel: k => ui.mother(k), swap: d => { cycle(d); ui.home(); }, bswap: d => { cycle(d); ui.map(sel, mi); }, ship: id => { shown = id; hub.refreshShips(id); ui.hangar(id); }, select: id => { save.ship = id; persist(); hub.refreshShips(id); ui.hangar(id); sfx('buy'); },
  buy: id => { if (pay({ credits: SHIPS[id].cost, alloy: SHIPS[id].alloy })) { save.owned[id] = { up: {}, air: 'rotary', ground: 'breaker' }; save.ship = id; persist(); sfx('buy'); hub.refreshShips(id); ui.hangar(id); } }, equip: (id, g) => { save.owned[id][GUNS[g].slot] = g; persist(); sfx('clamp', .6); ui.gun(null, id); }, buygun: (id, g) => { if (pay(GUNS[g].cost)) { save.guns.push(g); act.equip(id, g); sfx('buy'); } },
  up: (id, k) => { const u = save.owned[id].up, l = u[k] || 0; if (pay(upgradeCost(l))) { u[k] = l + 1; persist(); sfx('buy'); if (hub.ship?.userData.id === id) fit(hub.ship, id, u, k); ui.hangar(id); } }, mup: k => { const l = save.mother[k] || 0; if (pay(motherCost(l))) { save.mother[k] = l + 1; persist(); sfx('buy'); hub.setMother(); ui.mother(); } },
  shield: () => { if (save.shields < 1 && pay({ credits: shieldCost(world(sel)) })) { save.shields = 1; persist(); sfx('power'); ui.map(sel, mi); } },
  skip: () => { if (performance.now() - skipAt < 1500) return; if ((combat?.cine || combat?.killing)) combat.skipCine(); else if (telling) telling(); else hub.skip(); }, pause: () => { if (live() && !paused && !(combat?.cine || combat?.killing)) { setPaused(true); ui.pause(!!run, !run && !won() && hud.now, won()); } }, resume: () => { ui.clearUI(); setPaused(false); }, abort: () => { paused = false; pauseMusic(false); holdVoices(false); body.classList.remove('held'); if (run) return run.end(); if (won()) return claim(); const cp = combat?.cp; leave(); if (job?.mission.chapter) { screen = 'result'; resume = cp || null; hub.refreshShips(); hub.go('dock'); return ui.left(job.mission.name, cp); } if (job?.mission.defend && job.local) save.event = false; goHome(); },
  settings: () => { setBack = live() ? 'pause' : 'home'; ui.settings(setBack); }, closeset: () => { persist(); setBack === 'pause' ? ui.pause(!!run, !run && !won() && hud.now, won()) : goHome(); }, gfx: k => { save.settings.gfx = +k; combat && combat.mission.chapter !== 1 && combat.world.fill(combat.scene); run?.fill(); persist(); ui.settings(setBack); }, diff: k => { save.settings.diff = +k; combat?.ease(); persist(); ui.settings(setBack); }, tog: k => { save.settings[k] = !save.settings[k]; applyVolume(); persist(); ui.settings(setBack); },
  quit: () => { persist(); window.chrome.webview.postMessage('quit'); },
  skipstory: () => ui.confirmSkip(), skipyes: () => { resume = owed = null; hub.setMother(); opened(); }, replay: () => { save.story = 0; save.chapter = 1; save.replay = true; persist(); goHome(); },
  layout: () => { ui.clearOverlay(); hudEl.hidden = false; screen = 'layout'; editLayout(true, ui.layoutBar); ui.layoutBar(); }, layreset: () => { resetLayout(); ui.layoutBar(); }, laydone: () => { editLayout(false); hudEl.hidden = !live(); screen = combat ? 'combat' : run ? 'run' : 'home'; ui.settings(setBack); },
  // Loading starts the game afresh, so nothing of the old one is left in memory.
  saves: () => ui.saves(slots(), live() ? 'A save keeps everything up to your last finished mission.' : ''), saveto: i => { const ok = saveTo(+i); ui.saves(slots(), ok ? "Saved to slot " + i + "." : "Could not save. The storage is full or blocked."); }, saveask: i => ui.sure('Replace slot ' + i + '?', 'The game saved there will be overwritten.', 'saveto:' + i, 'Replace'),
  loadask: i => ui.sure('Load this game?', 'What you are playing now is kept under "Before last load".', 'loadyes:' + i, 'Load'), loadyes: i => loadFrom(+i) ? location.reload() : ui.saves(slots(), 'That save could not be read.'),
  newask: () => ui.sure('Start a new game?', 'What you are playing now is kept under "Before last load". Your slots stay as they are.', 'newyes', 'New game'), newyes: () => { newGame(); location.reload(); },
  fileout: async () => { const name = 'project-vanguard-save.json'; if (window.VanguardApp) return window.VanguardApp.save(name, toFile()); const f = new File([toFile()], name, { type: 'application/json' }); try { if (isTouch && navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); return ui.saves(slots(), 'Save file shared.'); } const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); ui.saves(slots(), 'Save file ready. Look in your downloads.'); } catch (e) { if (e.name !== 'AbortError') ui.saves(slots(), 'The save file could not be written.'); } },
  filein: () => { const p = document.createElement('input'); p.type = 'file'; p.accept = '.json,application/json'; p.onchange = async () => { const f = p.files[0]; if (!f) return; if (f.size < 2e6 && fromFile(await f.text())) location.reload(); else ui.saves(slots(), 'That is not a Project Vanguard save.'); }; p.click(); },
  cont: () => { const cp = resume; owed = null; if (!cp) return act.again(); if (!job.local) hub.arrive(job.planet); resume = cp; startCombat(); },
  after: () => { if (news.length) { const L = news; news = []; sfx('power'); return ui.unlocks(L); } if (save.event) return goHome(); hub.go('map'); goMap(); }, afterHangar: () => { settle(); if (!save.story) return goHome(); act.hangar(); }, again: () => { settle(); deploy(job); }, go: id => goMap(id),
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; unlockAudio(); const [k, ...a] = b.dataset.a.split(':'), s = (k === 'deploy' && a[0] === 'yes' || k === 'run' || k === 'again' ? 'launch' : b.classList.contains('bk') || ['unwarn', 'closeset', 'laydone'].includes(k) ? 'back' : 'click'); if (s !== 'click') sfx(s); act[k]?.(...a); if (s === 'click') sfx(s); }); // a purchase has its own sound, so the click gives way
document.addEventListener('pointerover', e => { const b = e.target.closest?.('#ui button, #labels button'); if (b && !b.contains(e.relatedTarget) && e.pointerType === 'mouse') sfx('hover', .6); });
{ // 3D view gestures: turn the ship, or drag, pinch and click the star map
  const v = $('view'), P = new Map(); let moved = 0, pinch = 0; const deck = () => ['home', 'hangar', 'mother'].includes(screen);
  addEventListener('pointerdown', e => { if (live() || !(e.target === v || (screen === 'map' && e.target.closest?.('#labels')))) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size === 1) moved = 0; pinch = 0; });
  addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; P.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); if (deck()) hub.spinV = dx * .22; else if (screen === 'fleet') { if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) hub.zoom(pinch / d); pinch = d; } else hub.turn(dx, dy); } else if (screen === 'map' && moved > 5) { if (sel) { if (moved > 40) goMap(); return; } if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) hub.zoom(pinch / d); pinch = d; } else hub.pan(dx, dy); } });
  const up = e => { if (!P.delete(e.pointerId)) return; if (e.type === 'pointerup' && moved < 6 && e.target === v) { if (screen === 'fleet') { const o = hub.pickShip(e.clientX, e.clientY); if (o && o !== hub.fsel) { sfx('open'); hub.look1(o); ui.fleet(hub); } } else if (screen === 'map' && hub.onFleet(e.clientX, e.clientY)) { sfx('open'); act.fleet(); } else if (screen === 'map') { const id = hub.pick(e.clientX, e.clientY); if (id && id !== sel) { sfx('open'); goMap(id); } else if (!id && sel) goMap(); } else if (screen === 'home') { const q = hub.anchor('ship'); if (Math.hypot(e.clientX - q.x, (e.clientY - q.y) * 1.8) < innerHeight * .24) { sfx('open'); act.hangar(); } } } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  addEventListener('click', e => { if (moved > 8 && e.target.closest?.('#labels')) { e.stopPropagation(); e.preventDefault(); } moved = 0; }, true); addEventListener('wheel', e => { if (screen === 'fleet') hub.zoom(Math.exp(e.deltaY * .0012)); if (screen === 'map') { if (sel) { if (e.deltaY > 0) goMap(); } else hub.zoom(Math.exp(e.deltaY * .0012)); } }, { passive: true });
}
document.addEventListener('input', e => { if (e.target.id === 'sens') save.settings.sens = +e.target.value; if (e.target.id === 'laysize') setSize(+e.target.value); if (e.target.id === 'voice') save.settings.voice = +e.target.value; if (e.target.id === 'music') save.settings.music = +e.target.value; });
addEventListener('pointerdown', () => { unlockAudio(); unlockMusic(); if (load?.built && load.t > .5) load.t = 9; }); addEventListener('keydown', e => { if (screen === 'scene' || (combat?.cine || combat?.killing)) { if (['Escape', 'Space', 'Enter'].includes(e.code)) act.skip(); return; } if (e.code !== 'Escape' || live()) return; if (screen === 'map') sel ? mi !== null ? goMap(sel) : goMap() : goHome(); else if (screen === 'fleet') hub.fsel ? act.fleetall() : goMap(); else if (['hangar', 'mother'].includes(screen)) goHome(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) return; if (won()) claim(); else act.pause(); });
// The Android app. Its back button does what the screen's own way back does; false means there is nowhere left to go, and the app steps aside.
window.vgBack = () => { const q = s => document.querySelector('#ui ' + s), b = q('[data-a="unwarn"]') || q('[data-a="laydone"]') || q('[data-a="closeset"]') || q('[data-a="resume"]') || q('.act .ln[data-a="saves"]') || q('.go[data-a="settings"]') || q('.strip .bk'); if (b) { b.click(); return true; } if (live()) { act.pause(); return true; } return screen !== 'home'; };
window.vgSaved = how => { if (how !== 'none') ui.saves(slots(), how === 'ok' ? 'Save file written.' : 'The save file could not be written.'); };
addEventListener('pagehide', () => { if (won()) claim(); });

let prev = performance.now(), slow = 0;
function step(dt) {
  if (load) { loading(dt); return; }
  if (live()) { if (!paused) { if (take('pause')) act.pause(); else { const k = teachScale(dt); if (k > .01) { live().update(dt * k); updateSubs(dt * k); } } } hub.flash = Math.max(0, hub.flash - dt * 1.4); } else { if (!hub.warm && hub.mode === 'dock' && hub.t > 1.2) { const T = post.warm ||= new THREE.WebGLRenderTarget(64, 64, { type: THREE.HalfFloatType, samples: post.main.samples }); T.texture.type = post.main.texture.type; hub.warmUp(renderer, T); } hub.update(dt); updateSubs(dt); ui.overlay(hub, screen, sel, mi); }
  if (!paused) lens.update(dt, camera);
  $('flash').style.opacity = Math.max(hub.flash, combat?.fade || 0).toFixed(3); $('heat').style.opacity = hub.heat.toFixed(3); if (ended) { const r = ended; ended = null; finish(r); } if (runEnd) { const r = runEnd; runEnd = null; endRun(r); }
}
const render = () => { if (load) return; const s = live() ? live().scene : hub.scene; post.speed = save.settings.shake ? live() ? camera.userData.speed || 0 : hub.mode === 'warp' ? .8 : 0 : 0; post.render(s, camera); };
function frame(now) {
  const raw = (now - prev) / 1000; prev = now; const dt = Math.min(.05, raw); requestAnimationFrame(frame); try { step(dt); } catch (e) { console.error(e); } render(); // one bad moment must not stop the game
  if (live() && !paused && !load && raw < .2) { slow = raw > .026 ? slow + 1 : Math.max(0, slow - 2); easy = raw < .0195 ? easy + 1 : Math.max(0, easy - 3); crawl = raw > .036 ? crawl + 1 : Math.max(0, crawl - 1); const least = crawl > 240 ? Math.min(low, 1.25) : low, to = slow > 90 && ratio > least ? Math.max(least, ratio * .88) : easy > 900 && ratio < top ? Math.min(top, ratio * 1.1) : 0; if (to) { easy = to > ratio ? 0 : -1800; slow = 0; ratio = to; resize(); hud.fxPx(); } } // a short burst of slow frames changes nothing; a device that stays slow gets a slightly smaller picture, and gets it back later
}
const fresh = !save.story || !!save.event; if (!fresh) goHome(); requestAnimationFrame(frame); // a new game or an attack opens with a scene, which waits for the loading screen to leave
// The loading screen stays until the hangar has been drawn, the planets are painted and the sounds are made. It never waits longer than ten seconds.
{ const el = $('boot'), t0 = performance.now(); let shown = 0, fonts = 0, drawn = 0; document.fonts.ready.then(() => { fonts = 1; }); if (window.VanguardApp || window.chrome?.webview) unlockAudio(); const n0 = renderer.info.render.frame;
  const tick = () => { drawn = Math.min(1, (renderer.info.render.frame - n0) / 30); const P = painted(), A = made(), t = performance.now() - t0, all = drawn * .3 + fonts * .1 + P * .35 + A * .25; shown = Math.max(shown, all); $('boot-i').style.transform = 'scaleX(' + shown + ')'; $('boot-n').textContent = Math.round(shown * 100) + '%'; $('boot-t').textContent = drawn < 1 ? 'Opening the hangar' : P < 1 ? 'Painting the planets' : A < 1 ? 'Tuning the engines' : 'Ready';
    if (all > .999 && t > 1200 || t > 10000) { if (window.VanguardApp || window.chrome?.webview) unlockMusic(); setTimeout(() => { if (fresh) goHome(); el.classList.add('out'); setTimeout(() => el.remove(), 700); }, 250); return; } setTimeout(tick, 80); }; tick(); }
if (import.meta.env.DEV) window.game = { step, render, act, save, hub, hud, input, renderer, camera, deploy, get combat() { return combat; }, get run() { return run; }, post, get screen() { return screen; }, get ratio() { return ratio; }, get paused() { return paused; } };
