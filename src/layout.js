// Touch control layout: positions are stored as screen fractions so they survive different phones and rotations.
import { save, persist } from './save.js';
const $ = s => document.querySelector(s);
const ITEMS = { stick: '#ring', fire: '.t.fire', missile: '.t.msl', boost: '.t.bst', brake: '.t.brk', roll: '.t.rol', flip: '.t.flp', flare: '.t.flr', swap: '.t.swp', support: '#support', radar: '#rad' };
export const NAMES = { stick: 'Steering stick', fire: 'Fire', missile: 'Missile', boost: 'Boost', brake: 'Brake', roll: 'Roll', flip: 'Flip', flare: 'Flares', swap: 'Switch gun', support: 'Support bar', radar: 'Radar' };
let editing = false, sel = 'fire', drag = null, onPick = () => {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// where the scope sits, measured only when something moved
export const scope = () => box ||= (q => ({ x: q.left + q.width / 2, y: q.top + q.height / 2, r: q.width / 2 }))($('#rad').getBoundingClientRect()); let box = null;
export function applyLayout() {
  box = null;
  if (!document.body.classList.contains('touch')) return; const L = save.settings.layout || {};
  for (const [k, q] of Object.entries(ITEMS)) {
    const e = $(q), l = L[k]; e.style.cssText = ''; if (!l) continue; const own = k === 'stick'; // the stick ring centres itself with margins
    e.style.right = e.style.bottom = 'auto'; e.style.transform = `${own ? '' : 'translate(-50%,-50%) '}scale(${l.s})`;
    const z = e.currentCSSZoom || 1, hw = e.offsetWidth * z * l.s / 2, hh = e.offsetHeight * z * l.s / 2; // small phones shrink the buttons with zoom, which also scales these offsets
    e.style.left = clamp(l.x * innerWidth, hw, Math.max(hw, innerWidth - hw)) / z + 'px'; e.style.top = clamp(l.y * innerHeight, hh, Math.max(hh, innerHeight - hh)) / z + 'px';
  }
  const z = $('#stick'), right = (L.stick?.x ?? 0) > .5; z.style.left = right ? '55%' : '0'; // touch zone follows the stick's side
}
const grab = k => { const L = save.settings.layout ||= {}; if (!L[k]) { const r = $(ITEMS[k]).getBoundingClientRect(); L[k] = { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, s: 1 }; } return L[k]; };
const mark = () => { for (const [k, q] of Object.entries(ITEMS)) $(q).classList.toggle('sel', editing && k === sel); };
export const selected = () => ({ name: NAMES[sel], size: save.settings.layout?.[sel]?.s ?? 1 });
export function setSize(s) { grab(sel).s = s; applyLayout(); mark(); }
export function resetLayout() { delete save.settings.layout; applyLayout(); mark(); }
export function editLayout(on, pick) { editing = on; drag = null; if (pick) onPick = pick; document.body.classList.toggle('editing', on); applyLayout(); mark(); if (!on) persist(); }
// Capture phase, so the buttons do not fire while being moved.
addEventListener('pointerdown', e => {
  if (!editing || e.target.closest('#ui')) return; e.stopPropagation(); e.preventDefault(); const hit = Object.entries(ITEMS).find(([, q]) => e.target.closest(q)); if (!hit) return;
  sel = hit[0]; const l = grab(sel); drag = { id: e.pointerId, dx: l.x * innerWidth - e.clientX, dy: l.y * innerHeight - e.clientY }; applyLayout(); mark(); onPick();
}, true);
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; e.stopPropagation(); const l = grab(sel); l.x = clamp((e.clientX + drag.dx) / innerWidth, 0, 1); l.y = clamp((e.clientY + drag.dy) / innerHeight, 0, 1); applyLayout(); mark(); }, true);
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, e => { if (drag && e.pointerId === drag.id) drag = null; }, true);
addEventListener('resize', () => { box = null; applyLayout(); });
