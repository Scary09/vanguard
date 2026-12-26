// Subtitles in the lower middle of the screen: speaker in colour, line in white, timed to how long it takes to say.
// Normal lines wait their turn. In an emergency (panic) people cut in and talk over each other, so several lines can be up at once.
import { sfx } from './audio.js';
import { speak, hush, lengthOf, prepare } from './voice.js';
const el = document.getElementById('subs'), q = []; let cur = null, t = 0, done = null, cue = null, lock = false, hot = [], rows = [];
const CHATTER = /^(Splash|Good kill|Target down|That one|I'm hit|He is on|Taking fire|Generator down)/, time = s => 1 + s.length * .052, fast = s => 1.15 + s.length * .036;
const tone = m => m[2] ? 'foe' : /Vale/.test(m[0]) ? 'cmd' : /Miller|Reyes/.test(m[0]) ? 'sq' : '';
const row = (m, up) => { const e = document.createElement('div'); e.className = tone(m) + (up ? ' hot' : ''); e.append(Object.assign(document.createElement('b'), { textContent: m[0] + ': ' }), m[1]); el.append(e); return e; };
export function say(who, text, foe, low) { if (lock || (low || CHATTER.test(text)) && (cur || q.length || rows.length || hot.length)) return; while (q.length > 3) q.shift(); q.push([who, text, foe]); prepare([[who, text]]); }
// lines: [who, text, seconds after the one before it, foe]. Whoever was talking is cut off.
export function panic(lines, inScene) { if (lock && !inScene) return; let at = 0; if (!inScene) { q.length = 0; hush(); if (cur?.row && t > .5) { cur.row.lastChild.textContent = cur[1].slice(0, Math.max(6, cur[1].lastIndexOf(' ', cur[1].length * .6))) + '-'; t = Math.min(t, .7); } } prepare(lines); let was = 0; for (const [w, s, d = .7, f] of lines) { const L = lengthOf(w, s); hot.push({ m: [w, s, f], at: at += L || was ? Math.max(d, was * .72) : d }); was = L; } } // spoken lines still overlap, but only their ends
// A short warning that always gets through, on top of whatever else is being said.
export function shout(who, text, foe) { if (!lock) hot.push({ m: [who, text, foe], at: 0, w: 1 }); }
// A written scene. Nothing else can speak over it. [null, seconds] is silence, ['!', name] calls onCue(name), ['+', lines] is a burst of panic on top of the next line.
export function scene(lines, end, onCue) { clearSubs(); prepare(lines); q.push(...lines); done = end; cue = onCue; lock = true; }
export const clearSubs = () => { hush(); q.length = 0; cur = null; t = 0; done = cue = null; lock = false; hot = []; rows = []; el.replaceChildren(); el.className = ''; };
export const talking = () => !!cur || q.length > 0 || hot.length > 0 || rows.length > 0;
export function updateSubs(dt) {
  for (const h of hot) if ((h.at -= dt) <= 0) { h.go = 1; while (rows.length > 2) rows.shift().e.remove(); const e = row(h.m, true), pan = Math.random() * .8 - .4; if (h.w) e.classList.add('warn'); const d = speak(h.m[0], h.m[1], { pan, over: true }); rows.push({ e, t: Math.max(d ? d + .15 : 0, fast(h.m[1]) + (h.w ? .35 : 0)) }); if (!d) sfx('radio', .8, pan); } hot = hot.filter(h => !h.go);
  rows = rows.filter(r => (r.t -= dt) > 0 || r.e.remove()); normal(dt); el.className = el.childElementCount ? 'on' : '';
}
function normal(dt) {
  if (cur && (t -= dt) > 0) return; if (cur?.row) { cur.row.remove(); cur.row = null; } if (cur && t > -.14) return;
  if (!lock && (hot.length || rows.length)) { cur = null; return; } // calm voices wait
  const m = q.shift(); if (!m) { cur = null; lock = false; if (done) { const f = done; done = null; f(); } return; }
  if (m[0] === '!') { cur = null; cue?.(m[1]); return; } if (m[0] === '+') { cur = null; panic(m[1], true); return; } cur = [...m]; if (m[0] === null) { t = m[1]; return; }
  const d = speak(m[0], m[1]); t = d ? d + .22 : time(m[1]); cur.row = row(m); if (!d) sfx('radio');
}
