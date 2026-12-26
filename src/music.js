// Plays whatever audio files are in /music. Vite finds them at build time, so no code changes are needed to add a track.
import { save } from './save.js';
import { ducked } from './audio.js';
export const MUSIC_BY = 'Simulacra, Pursuit, Terminus, Escape Velocity, Vanguard, Soldier of Fortune, Ambush, Legionnaire, Goliath, Juggernaut, Fate and Fortune, Primal Carnage, Venom, Contagion and Decoherence (shortened) by Scott Buckley, released under CC-BY 4.0. www.scottbuckley.com.au';
const files = import.meta.glob('/music/**/*.{mp3,ogg,m4a,aac,wav,flac}', { eager: true, query: '?url', import: 'default' });
// music/hangar, music/battle, music/boss are shared. music/patrol is for the opening scene and the morning patrol: dark and quiet, and silent if the folder is empty. music/world/<planet>.mp3 and music/bosses/<planet>.mp3 belong to one place and win over the shared ones.
const lists = { hangar: [], battle: [], boss: [] };
for (const [p, url] of Object.entries(files)) { const [, , a, b] = p.split('/'), k = a === 'world' || a === 'bosses' ? a + ':' + b.replace(/\.\w+$/, '').split(/[-_ ]/)[0] : a; (lists[k] ||= []).push(url); }
// The endless run has a song of its own if there is one: any file called vogue in the music folder, or anything in music/run. RUN below sets the order.
lists.run = Object.entries(files).filter(([p]) => /\/vogue[^/]*$/i.test(p) || p.startsWith('/music/run/')).sort(([a], [b]) => /vogue/i.test(b) - /vogue/i.test(a)).map(([, u]) => u); for (const k in lists) if (k !== 'run') lists[k] = lists[k].filter(u => !lists.run.includes(u));
// Which track opens on each world and against each boss, and which one follows it. Neighbouring worlds never open with the same one, and each new mission on a world opens with the other one. A file of the world's own still wins.
const S = 'simulacra', P = 'pursuit', T = 'terminus', H = 'escape_velocity', V = 'vanguard', O = 'soldier_of_fortune', A = 'ambush', L = 'legionnaire', K = 'legend_will_rise', W = 'boss_battle_loop', X = 'sinister_boss', Y = 'epic_boss_battle', Z = 'fall_of_nightmares', G = 'goliath', J = 'juggernaut', C = 'fate_and_fortune', M = 'primal_carnage', N = 'venom', Q = 'contagion';
// These build up slowly; a fight joins them where they get going.
// Where each boss track really hits, in seconds. An enemy ace arrives on that beat.
const HIT = { boss_battle_loop: 35.5, epic_boss_battle: 0, fall_of_nightmares: 42.1, fate_and_fortune: 1.45, sinister_boss: 1.45, goliath: 47.3, juggernaut: 46.1, primal_carnage: 17.9 };
const FROM = { mirage: 7, ambush: 20, terminus: 20, vanguard: 30, primal_carnage: 8, contagion: 41 };
// These end in a stretch of silence; the next song starts here instead.
const END = { contagion: 115, venom: 68, mirage: 112.6, redline: 109.8 };
const THEME = {
  battle: { pluto: [S, H], triton: [A, O], neptune: [P, L], miranda: [S, P], uranus: [V, K], enceladus: [H, A], titan: [P, S], saturn: [T, L], io: [O, S], europa: [L, V], jupiter: [S, T], mercury: [P, H], venus: [H, O], luna: [A, V], earth: [L, T], phobos: [S, A], deimos: [O, P], mars: [T, K] },
  boss: { pluto: [W, J], triton: [X, M], neptune: [Z, G], miranda: [J, X], uranus: [C, W], enceladus: [M, Z], titan: [J, Y], saturn: [G, C], io: [Z, J], europa: [X, G], jupiter: [Y, Z], mercury: [M, W], venus: [J, X], luna: [C, M], earth: [G, Z], phobos: [X, J], deimos: [Y, C], mars: [G, Y] } };
const byName = Object.fromEntries(Object.entries(files).map(([p, u]) => [p.split('/').pop().replace(/\.\w+$/, ''), u]));
// the menu keeps its first theme, Chasing Memories; these two came later and are not for the menu
lists.hangar = lists.hangar.filter(u => u !== byName.hope && u !== byName.legend_will_rise);
// measured loudness of each track, so none of them jumps out
const RMS = { vogue: .323, sexy_magic: .176, mirage: .223, redline: .238, decoherence: .075, chasing_memories: .249, hope: .145, legend_will_rise: .265, simulacra: .148, pursuit: .145, terminus: .139, escape_velocity: .16, vanguard: .146, soldier_of_fortune: .178, ambush: .091, legionnaire: .143, goliath: .141, juggernaut: .131, fate_and_fortune: .136, primal_carnage: .092, venom: .205, contagion: .175, fall_of_nightmares: .207, sinister_boss: .18, epic_boss_battle: .424, boss_battle_loop: .212 };
const gain = Object.fromEntries(Object.entries(byName).map(([n, u]) => [u, Math.min(1.7, .19 / (RMS[n] || .19))]));
const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const trackCount = Object.keys(files).length;
// The endless run: the songs take turns opening it, then it gets heavier the longer you last. Any other file in music/run joins at the end.
const RUN = [['vogue', 'redline', 'sexy_magic', 'mirage'], ['sexy_magic', 'mirage', 'vogue', 'redline'], ['mirage', 'vogue', 'redline', 'sexy_magic'], ['redline', 'sexy_magic', 'mirage', 'vogue']], KNOWN = new Set(RUN[0].map(k => byName[k]));
let wait = false, rise = .12, fall = .93, runN = 0, runs = Math.random() * 4 | 0; let mode = '', place = '', cur = null, last = '', ready = false, held = false, low = false; const fading = new Set(), turn = {};
function next() {
  const mine1 = byName[own.shift()]; const own1 = place && (mode === 'battle' ? lists['world:' + place] : mode === 'boss' ? lists['bosses:' + place] : null), pair = (THEME[mode]?.[place] || []).map(n => byName[n]).filter(Boolean), pub = mode === 'run' ? lists.battle : lists[mode]?.length ? lists[mode] : mode === 'boss' ? lists.battle : [], L = mine1 ? [mine1] : own1?.length ? own1 : pair.length ? pair : place && pub.length > 1 && mode !== 'hangar' ? [pub[hash(place) % pub.length]] : pub; if (cur) { fading.add(cur); cur = null; } if (!L.length || !ready) return;
  const n = mode === 'run' ? runN++ : 0, R = RUN[runs % 4].map(k => byName[k]).filter(Boolean).concat(lists.run.filter(u => !KNOWN.has(u))), song = mode === 'run' && (R.length > 2 ? R[n % R.length] : R.length && n % 3 < R.length ? R[n % 3] : null), pool = song ? [song] : L === pair ? [L[(turn[mode + place] = (turn[mode + place] ?? -1) + 1) % L.length]] : L.length > 1 ? L.filter(u => u !== last) : L; last = pool[Math.random() * pool.length | 0];
  const nm = Object.keys(byName).find(n => byName[n] === last), from = wait ? Math.max(0, (HIT[nm] || 0) - .12) : mode !== 'hangar' && FROM[nm], a = cur = new Audio(last); a.preload = 'auto'; a.volume = 0; if (from) a.onloadedmetadata = () => { try { a.currentTime = from; } catch { /* from the top, then */ } }; if (END[nm]) a.ontimeupdate = () => { if (cur === a && a.currentTime > END[nm]) { a.ontimeupdate = null; a.onended(); } }; a.onended = a.onerror = () => { if (cur === a) { if (!a.ended && !a.error) fading.add(a); cur = null; setTimeout(() => { if (!cur) next(); }, a.error ? 3000 : 0); } }; if (!wait && !fading.size) a.play().catch(() => {}); // otherwise the loop below starts it, once the old song is out
}
// Fights with songs of their own. They play in this order every time, and the pair only takes over once they have run out.
const OWN = { 'Four Aces': [P, Q], 'Black Squadron': [Q, S], 'Stormchasers': [P, N], 'Terminator Line': [S, Q], 'Foundry Row': [Q, P], 'Carrier under attack': [N, P] }; let own = [];
export const playMusic = (m, at = '', name = '') => { if (m === 'run' && mode !== 'run') { runN = 0; runs++; } own = m === 'battle' && OWN[name] ? [...OWN[name]] : []; if (m === 'hangar' || m === 'patrol') at = ''; const held = wait; wait = false; if (m === mode && at === place) { if (held && cur) { rise = .6; cur.play().catch(() => {}); } return; } rise = m === 'hangar' ? .05 : .09; fall = .88; mode = m; place = at; next(); };
// A boss is seconds away: the battle track sinks to nothing over about two seconds while the boss track waits, wound to its first big hit. playMusic('boss') then lets it go.
export const bossSoon = at => { if (mode === 'boss') return; own = []; mode = 'boss'; place = at; wait = true; fall = .9; next(); };
// The boss is dead: his music dies with him, and what is left of the fight comes back quietly.
export const bossOver = () => { if (mode !== 'boss') return; const at = place; fall = .962; mode = 'after'; if (cur) { fading.add(cur); cur = null; } setTimeout(() => { if (mode !== 'after') return; mode = 'battle'; place = at; rise = .025; next(); }, 5200); };
export const unlockMusic = () => { if (!ready) { ready = true; next(); } };
export const holdMusic = h => { held = h; if (!h) low = false; };
export const pauseMusic = v => { low = v; }; // the pause screen only turns it down, whatever a scene asked for
// One song at a time: a new one waits until the old one is gone, except a boss, whose entrance is timed. Fades follow the clock, so a slow load cannot leave a song hanging.
// Two copies of the game open at once: only the one you last touched plays music.
const me = Math.random(), line = 'BroadcastChannel' in window ? new BroadcastChannel('vanguard-music') : null; let mine = true, was = performance.now();
if (line) { line.onmessage = e => { if (e.data !== me) { mine = false; quiet(); } }; const claim = () => { mine = true; line.postMessage(me); }; for (const k of ['pointerdown', 'keydown', 'focus']) addEventListener(k, claim, true); }
function quiet() { for (const a of fading) a.pause(); fading.clear(); if (cur && !wait) { cur.volume = 0; cur.pause(); } }
document.addEventListener('visibilitychange', () => { if (document.hidden) quiet(); });
setInterval(() => {
  const now = performance.now(), k = Math.min(60, (now - was) / 60); was = now;
  for (const a of fading) { a.volume *= fall ** k; if (a.volume < .01) { a.pause(); fading.delete(a); } }
  const v = document.hidden || !mine ? 0 : Math.min(1, save.settings.music * (cur ? gain[last] ?? 1 : 1) * (ducked() < 1 ? .55 : 1) * (low ? .65 : held === 'mute' ? 0 : held ? .35 : 1)); if (!cur || wait || rise < .5 && [...fading].some(a => a.volume > .04)) return;
  cur.volume = Math.max(0, Math.min(1, cur.volume + (v - cur.volume) * (1 - (1 - rise) ** Math.min(k, 8)))); if (v < .005 && cur.volume < .01) cur.pause(); else if (cur.paused && v >= .005 && !cur.ended) cur.play().catch(() => {});
}, 60);
