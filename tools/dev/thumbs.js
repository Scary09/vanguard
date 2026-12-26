// Plays the opening with touch events only, the way a phone does: no keys, no mouse. await thumbs(seconds)
const P = (el, type, x, y, id) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1 }));
const mid = el => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, $ = q => document.querySelector(q), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// the finger lands on whatever is really on top there, so a covered button counts as broken
const hit = (x, y) => document.elementFromPoint(x, y) || document.body;
let sid = null; const held = {};
export const stick = (x, y) => { const z = $('#stick'), b = z.getBoundingClientRect(), cx = b.left + b.width * .4, cy = b.top + b.height * .6; if (sid === null) { sid = 1; P(hit(cx, cy), 'pointerdown', cx, cy, 1); } const l = Math.max(1, Math.hypot(x, y)); P(z, 'pointermove', cx + x / l * 58, cy + y / l * 58, 1); };
export const letgo = () => { if (sid !== null) { P($('#stick'), 'pointerup', 0, 0, 1); sid = null; } };
export const tap = q => { const [x, y] = mid($(q)), e = hit(x, y), ok = !!e.closest(q); P(e, 'pointerdown', x, y, 5); P(e, 'pointerup', x, y, 5); return ok; };
export const hold = (q, on) => { if (!!held[q] === on) return true; held[q] = on; const [x, y] = mid($(q)), e = hit(x, y); P(on ? e : $(q), on ? 'pointerdown' : 'pointerup', x, y, 6); if (on && !e.closest(q)) (window.COV ||= []).push(q + ' under ' + (e.id || e.className || e.tagName) + ' ' + game.screen + ' ' + game.combat?.phase); return !!e.closest(q) || !on; };
export function run(sec, log = window.TLOG ||= [], shot) {
  const g = window.game, dt = 1 / 30; let last = window.TL || '', bad = new Set();
  for (let t = 0; t < sec; t += dt) {
    const c = g.combat; if (!c || g.screen !== 'combat') { g.step(dt); if (g.screen === 'scene') { const b = $('#ui [data-a=skip]'); if (b) b.click(); } else if (g.screen !== 'combat' && !c) return log.push('screen ' + g.screen), log; continue; }
    const teach = $('#teach')?.className === 'on', p = c.p, S = c.S || {}, les = c.hud.lessonOn, w = { roll: '.rol', flip: '.flp', boost: '.bst', brake: '.brk', swap: '.swp', lock: '.msl', aim: '.fire' }[les]; const k = [c.acts[c.ai], S.s, les, teach ? 'CARD ' + $('#teach b').textContent + (($('#teach kbd') && ' [' + $('#teach kbd').textContent + ']') || '') : ''].join(' '); if (k !== last) { log.push(Math.round(c.time) + 's ' + k); last = window.TL = k; if (teach && shot) return log; }
    if (teach) { if ((held.t = (held.t || 0) + dt) > 1.6) { held.t = 0; P(hit(innerWidth / 2, innerHeight * .45), 'pointerdown', innerWidth / 2, innerHeight * .45, 9); P($('#look'), 'pointerup', 0, 0, 9); } g.step(dt); continue; }
    if (!c.cine && c.phase === 'play') {
      const E = c.ents.filter(e => e.team === 'e' && e.alive && !e.invuln && !e.flee).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos)), e = E[0]; let q = p.mark && e ? p.mark : e ? e.pos : c.mark || (c.canLand && c.gate); if (les === 'look') { letgo(); const L = $('#look'), b = L.getBoundingClientRect(), x = b.left + 60, y = b.top + 30; if (!held.look) { held.look = 1; const h = hit(x, y); if (!h.closest('#look')) bad.add('look covered by ' + (h.id || h.className)); P(h, 'pointerdown', x, y, 3); } P(L, 'pointermove', x + 60 + Math.sin(t * 3) * 40, y, 3); } else { if (held.look) { P($('#look'), 'pointerup', 0, 0, 3); held.look = 0; }
        if (q) { const dx = q.x - p.pos.x, dy = q.y - p.pos.y, dz = q.z - p.pos.z, d = Math.hypot(dx, dy, dz); let yw = wrap(Math.atan2(-dx, -dz) - p.yaw), pt = Math.asin(dy / d) - p.pitch; const sv = v => Math.sign(v) * (Math.min(1, Math.abs(v)) ** .74 * .93 + .05); stick(sv(-yw * 2.2), -sv(pt * 2.2)); } else letgo(); }
      const far = c.mark && c.mark.distanceTo(p.pos) > 420; let ok = true; ok = hold('.bst', les === 'boost' || (!e && far && les !== 'brake')) && ok; ok = hold('.brk', les === 'brake') && ok; ok = hold('.fire', !!e && les !== 'lock') && ok; if (!ok) bad.add('held button covered');
      held.c = (held.c || 0) - dt; if (held.c < 0) { let u = null; if (les === 'roll' && c.missiles.some(m => m.target === p && m.pos.distanceTo(p.pos) < 230)) u = '.rol'; else if (c.threat < 200) u = '.rol'; else if (les === 'flip') u = '.flp'; else if (e && p.locked && e.fighter !== false && p.slot === 'air') u = '.msl'; if (e && e.kind === 'freighter' && p.slot === 'air') u = '.swp'; else if (e && e.fighter && p.slot === 'ground') u = '.swp'; if (u) { held.c = .7; if (!tap(u)) bad.add(u + ' covered'); } }
    }
    g.step(dt);
  }
  if (bad.size) log.push('BAD ' + [...bad]); return log;
}
window.thumbs = run;
