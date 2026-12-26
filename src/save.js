import { PLANETS, STAGES, HOME, BELT, SHIPS, GUNS } from './data.js';
const KEY = 'vanguard-save-3';
const fresh = () => ({ story: 0, chapter: 1, credits: 300, alloy: 12, cores: 0, ship: 'kestrel', owned: { kestrel: { up: {}, air: 'rotary', ground: 'breaker' } }, guns: ['rotary', 'breaker'], shields: 0, grades: {}, mother: {}, done: {}, event: false, best: 0,
  settings: { sound: true, music: .6, voice: .9, invert: false, sens: 1, autofire: false, shake: true, flash: true, tips: true, diff: 1 }, seenHelp: false, taught: {} });
let data = fresh();
try { const raw = JSON.parse(localStorage.getItem(KEY)); if (raw) { const f = fresh(); data = { ...f, ...raw, settings: { ...f.settings, ...raw.settings } }; } } catch { /* corrupt or blocked storage: start fresh */ }
export const save = data;
export const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* storage unavailable */ } };
export const canPay = c => save.credits >= c.credits && save.alloy >= (c.alloy || 0) && save.cores >= (c.cores || 0);
export const pay = c => { if (!canPay(c)) return false; save.credits -= c.credits; save.alloy -= c.alloy || 0; save.cores -= c.cores || 0; persist(); return true; };
export const world = id => PLANETS.find(p => p.id === id);
const mainOf = p => p.missions.map((m, i) => [m, i]).filter(([m]) => !m.side);
export const isDone = (p, i) => !!save.done[p.id + i];
export const liberated = p => !!p.missions && mainOf(p).every(([, i]) => isDone(p, i));
const stageOf = p => STAGES.findIndex(s => s.includes(p.id));
// What must be cleared before this world opens, or null if it is open.
export const worldGate = p => { const i = stageOf(p); if (i < 1) return null; const b = STAGES.slice(0, i).flat().map(world).find(q => !liberated(q)); return b || null; };
// Reason a mission is locked, or null. Side missions are never locked, only dangerous.
export const missionLock = (p, i) => { if (p.missions[i].side) return null; const g = worldGate(p); if (g) { const j = g.missions.findIndex((m, k) => !m.side && !isDone(g, k)); return `Clear ${g.missions[j].name} on ${g.name} first`; } const b = mainOf(p).find(([, k]) => k < i && !isDone(p, k)); return b ? `Clear ${b[0].name} first` : null; };
export const nextMission = () => { for (const s of STAGES) for (const id of s) { const p = world(id), i = p.missions.findIndex((m, k) => !m.side && !isDone(p, k)); if (i >= 0) return [p, i]; } return null; };
// Everything that is open or within reach right now, so the game can tell you what a mission changed.
export const reach = () => { const L = {}; for (const p of PLANETS) { if (!worldGate(p) && stageOf(p) >= 0) L['w' + p.id] = ['world', p.name, p.id]; p.missions.forEach((m, i) => { if (!m.side && !missionLock(p, i) && !isDone(p, i)) L['m' + p.id + i] = ['mission', m.name, p.id, i]; }); } for (const k in SHIPS) if (!save.owned[k] && canPay(SHIPS[k])) L['s' + k] = ['ship', SHIPS[k].name, k]; for (const k in GUNS) if (!save.guns.includes(k) && canPay(GUNS[k].cost)) L['g' + k] = ['gun', GUNS[k].name, k]; L['a' + allies()] = ['wing', allies() + ' wingmen fly with you']; return L; };
export const freed = () => PLANETS.filter(liberated).length;
// Where the carrier lives: Earth before the fall and after it is retaken, the belt in between.
export const homeWorld = () => save.story === 0 || liberated(world(HOME)) ? world(HOME) : BELT;
// What each world adds to the fleet: crews and hulls come from places that have crews, metal, reactors or a yard.
export const GAIN = { pluto: [0, 1], triton: [0, 1], neptune: [0, 1], miranda: [0, 1], phobos: [1, 0], deimos: [0, 1], mars: [0, 1], uranus: [2, 1], enceladus: [0, 1], titan: [2, 0], saturn: [0, 1], io: [2, 0], europa: [1, 1], jupiter: [0, 1], mercury: [3, 1], venus: [1, 0], luna: [1, 1], earth: [1, 1] };
export const fleetNow = () => { let f = 3, w = 2; for (const k in GAIN) if (liberated(world(k))) { f += GAIN[k][0]; w += GAIN[k][1]; } return { frigates: f, flights: Math.min(9, w), sister: liberated(world('mercury')), ships: 1 + f + (liberated(world('mercury')) ? 1 : 0) }; };
export const allies = () => Math.min(5, 1 + Math.floor(freed() / 3)); // pilots who fly in with you on big missions
// Saved games: three slots of your own, plus slot 0, which always keeps what a load or a new game replaced.
const SLOT = 'vanguard-slot-', num = (v, d) => Number.isFinite(v) && v >= 0 ? v : d, obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : null;
function clean(raw) { // a file can come from anywhere, so only what the game understands gets in
  if (!obj(raw) || !obj(raw.done) || !obj(raw.owned) || !Number.isFinite(raw.credits)) return null; const f = fresh(), o = {}; for (const k in f) if (k !== 'settings') o[k] = typeof raw[k] === typeof f[k] && Array.isArray(raw[k]) === Array.isArray(f[k]) && raw[k] !== null ? typeof f[k] === 'number' ? num(raw[k], f[k]) : raw[k] : f[k];
  o.owned = Object.fromEntries(Object.entries(o.owned).filter(([k, v]) => Object.hasOwn(SHIPS, k) && obj(v)).map(([k, v]) => [k, { up: obj(v.up) ? Object.fromEntries(Object.entries(v.up).map(([a, b]) => [a, num(b, 0)])) : {}, air: Object.hasOwn(GUNS, v.air) ? v.air : 'rotary', ground: Object.hasOwn(GUNS, v.ground) ? v.ground : 'breaker' }]));
  if (!o.owned.kestrel) o.owned.kestrel = f.owned.kestrel; if (!o.owned[o.ship]) o.ship = 'kestrel'; o.guns = [...new Set([...f.guns, ...o.guns.filter(g => Object.hasOwn(GUNS, g))])]; return o; }
const read = i => { try { const s = JSON.parse(localStorage.getItem(SLOT + i)); const d = clean(s?.data); return d ? { at: num(s.at, 0), data: d } : null; } catch { return null; } };
const copy = () => { const { settings, ...d } = JSON.parse(JSON.stringify(save)); return d; };
export const slots = () => [1, 2, 3, 0].map(i => { const s = read(i); return { i, at: s?.at, worlds: s ? PLANETS.filter(p => p.missions.some(m => !m.side) && mainOf(p).every(([, k]) => s.data.done[p.id + k])).length : 0, credits: s?.data.credits }; });
export const saveTo = i => { try { localStorage.setItem(SLOT + i, JSON.stringify({ at: Date.now(), data: copy() })); return true; } catch { return false; } };
const put = d => { const s = save.settings; for (const k of Object.keys(save)) delete save[k]; Object.assign(save, fresh(), d, { settings: s }); persist(); };
export const loadFrom = i => { const s = read(i); if (!s) return false; saveTo(0); put(s.data); return true; };
export const newGame = () => { saveTo(0); put({}); };
export const toFile = () => JSON.stringify({ game: 'project-vanguard', version: 3, at: Date.now(), data: copy() }, null, 1);
export const fromFile = text => { let d = null; if (/[<>]/.test(text)) return false; try { const r = JSON.parse(text); d = r?.game === 'project-vanguard' ? clean(r.data) : null; } catch { /* not a save */ } if (!d) return false; saveTo(0); put(d); return true; };
