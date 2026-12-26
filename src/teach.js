// The first time something important comes up, the fight slows to a stop, a card explains it, and you decide when to go on.
import { isTouch } from './input.js';
import { sfx, muffle } from './audio.js';
export const ESSENTIAL = new Set(['l_steer', 'l_look', 'l_boost', 'l_brake', 'l_roll', 'l_flip', 'l_aim', 'l_lock', 'l_swap', 'l_land', 'wrong', 'gens', 'nodes', 'repair', 'strike']);
const SLOW = .55, HOLD = .75, BACK = .6; let T = null, el = null;
const node = () => el ||= document.body.appendChild(Object.assign(document.createElement('div'), { id: 'teach' }));
export function teach(h, t, key, does) {
  const e = node(); T = { t: 0, out: 0 }; muffle(true); sfx('open');
  e.innerHTML = `<div class="tc"><i></i><div class="tb"><b>${h}</b><p>${t}</p></div>${key ? `<div class="tk"><kbd>${key}</kbd><span>${does}</span></div>` : ''}<small>${isTouch ? 'Tap to continue' : 'Click or press Space to continue'}</small></div>`;
  e.className = ''; void e.offsetWidth; e.className = 'on'; document.body.classList.add('teaching');
}
export function teachOff() { if (!T && !el?.className) return; T = null; muffle(false); node().className = ''; document.body.classList.remove('teaching'); }
// how fast the world runs right now: 1 normally, easing to 0 while a card is up, and easing back afterwards
export function teachScale(dt) {
  if (!T) return 1; T.t += dt; if (!T.out) { const k = Math.max(0, 1 - T.t / SLOW); return k * k; }
  const k = Math.min(1, (T.t - T.out) / BACK); if (k >= 1) T = null; return Math.max(.02, k * k * (3 - 2 * k));
}
const go = () => { if (!T || T.out || T.t < HOLD || document.body.classList.contains('held')) return false; T.out = T.t; muffle(false); sfx('launch', .35); node().className = 'off'; document.body.classList.remove('teaching'); return true; };
addEventListener('pointerdown', e => { if (!e.target.closest?.('#pause')) go(); }, true);
addEventListener('mousedown', go, true);
addEventListener('keydown', e => { if (e.repeat || e.code === 'Escape') return; if (['Space', 'Enter'].includes(e.code)) { if (go()) { e.preventDefault(); e.stopImmediatePropagation(); } } else if (T && !T.out && T.t > 1.2) { const k = el.querySelector('kbd')?.textContent || ''; if (k.split(/[^A-Za-z0-9]+/).some(q => q && (e.key.toUpperCase() === q.toUpperCase() || e.code.toUpperCase().includes(q.toUpperCase()) && q.length > 2))) go(); } }, true);
