// The things people say over and over in a fight. Every list is a shuffled deck: nothing comes round again until the rest has been heard,
// and the deck keeps its place from one mission to the next.
import { save, liberated, world } from './save.js';
import { ANY, WORLD } from './worldtalk.js';
import { talking } from './subs.js';
import { CALLS as T, OVER } from './calls.js';
const B = 'Bridge', V = 'Commander Vale', M = 'mate';
const bags = {}; export const draw = (k, list) => { let b = bags[k]; if (!b?.length) { const last = bags[k + '!']; b = list.map((_, i) => i).sort(() => Math.random() - .5); if (b.length > 1 && b.at(-1) === last) b.unshift(b.pop()); bags[k] = b; } return list[bags[k + '!'] = b.pop()]; };
export const mate = () => liberated(world('mars')) ? 'Sabre Two' : 'Sergeant Miller';
const LOW = new Set(['kill', 'hit', 'gen', 'more', 'reinf']); // can be skipped when somebody is already talking
const HUSH = new Set(['kill', 'hit', 'more', 'last', 'reinf', 'mate', 'mateLate', 'aceIn', 'engine', 'gen', 'others']); // nobody comments on small things while you fight a boss
export function chat(c, key, v = {}) {
  if (c.bossing && HUSH.has(key)) return;
  const gone = liberated(world('mars')), alone = !c.ents.some(e => e.mate && e.alive), [who, all] = T[key], ok = l => !(alone || gone) || !JSON.stringify(l).includes('"' + M + '"') && !(l[0] === M);
  const fill = s => s.replace(/\{(\w+)\}/g, (_, q) => v[q]), name = w => w === M ? mate() : w === 'Frigate Sabre' && !liberated(world('uranus')) ? 'Frigate Kite' : w;
  const text = l => fill(gone ? l.replace(/\bTwo\b/g, 'Lead') : l), first = l => Array.isArray(l) ? Array.isArray(l[0]) ? l[0][1] : l[1] : l, list = all.filter(l => who === M || ok(l)); let l = null; for (let i = 0; i < list.length * 2 && !l; i++) { const q = draw(key + (list.length === all.length ? '' : '-'), list); if (c.fresh(text(first(q)))) l = q; } if (!l) return;
  if (Array.isArray(l) && Array.isArray(l[0])) return c.panic(l.map(([w, s, d]) => [name(w), fill(gone ? s.replace(/\bTwo\b/g, 'Lead') : s), d, /^Enemy/.test(w)]));
  const [w, s] = Array.isArray(l) ? l : [who, l]; c.radio(name(w), fill(gone ? s.replace(/\bTwo\b/g, 'Lead') : s), /^Enemy/.test(w), LOW.has(key), true);
}
export function arrive(c, key) { const id = c.planet.id, L = OVER[id]; if (!L || liberated(c.planet) || Math.random() < .25) return chat(c, key); const l = draw('over' + id, L), [w, s] = Array.isArray(l) ? l : [B, l]; if (w === M && !c.ents.some(e => e.mate)) return chat(c, key); c.radio(w === M ? mate() : w, s); }
// Fills the quiet: somebody has something to say every few seconds of a fight, and most of it belongs to where you are.
const WHO = { B, V, M, X: 'Enemy Pilot', Y: 'Enemy Lead', C: 'Enemy Control' };
export function ambient(c, dt) {
  if (c.mission.chapter || c.phase !== 'play' || c.focus || c.bossing) return; if ((c.amb = (c.amb ?? 9) - dt) > 0) return; if (talking()) { c.amb = 2.2; return; } c.amb = 6 + Math.random() * 5;
  const id = c.planet.id, L = !liberated(c.planet) && WORLD[id], n = c.ambN = (c.ambN || 0) + 1, H = save.heard ||= {}, old = H[id] ||= [], any = H.any ||= []; if (n === 6 && !c.tries && liberated(world('uranus')) && id !== 'io') return chat(c, 'others'); const late = liberated(world('mars')); const fit = q => !(late && q.some(s => s[0] === 'M')), left = L ? L.map((_, i) => i).filter(i => L[i] && !old.includes(i)) : [], most = L ? Math.ceil(L.filter(Boolean).length / Math.max(1, c.planet.missions.filter(m => !m.side).length)) : 0; let l = null;
  if (left.length && n % 2 && (c.ambW || 0) < most) { c.ambW = (c.ambW || 0) + 1; const i = left[0]; old.push(i); l = L[i]; } // in the order they were written, a few per mission
  else { // anything else: whatever has gone unheard the longest, and never twice in one mission
    const said = c.ambSaid ||= new Set(), free = ANY.map((_, i) => i).filter(i => ANY[i] && !said.has(i) && fit(ANY[i])).sort((a, b) => any.indexOf(a) - any.indexOf(b)), fresh = free.filter(i => !any.includes(i)), i = fresh.length ? fresh[Math.random() * fresh.length | 0] : free[0]; if (i === undefined) return; said.add(i); const at = any.indexOf(i); if (at >= 0) any.splice(at, 1); any.push(i); l = ANY[i]; }
  if (l) for (const s of l) c.radio(s[0] === 'M' ? mate() : WHO[s[0]], late && !'XYC'.includes(s[0]) ? s.slice(2).replace(/\bTwo\b/g, 'Lead') : s.slice(2), 'XYC'.includes(s[0]));
}
