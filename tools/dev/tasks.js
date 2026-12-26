// Plays one of the eight special objectives with a simple pilot: await task('neptune', 0, 'hunt'); with { bad: true } it does the wrong thing and should fail
const B = await import('/src/bot.js'), D = await import('/src/data.js');
const step = (c, A, o = {}) => {
  const dt = 1 / 30, p = c.p, V = p.pos.constructor, S = c.S; p.entry = 0;
  const fly = (to, h, sp = p.st.speed) => { const dx = to.x - p.pos.x, dz = to.z - p.pos.z, yaw = Math.atan2(-dx, -dz), w = Math.atan2(Math.sin(yaw - p.yaw), Math.cos(yaw - p.yaw)); p.yaw += Math.max(-1.6 * dt, Math.min(1.6 * dt, w)); const m = Math.max(.3, 1 - Math.abs(w) * .5) * sp * dt, W = c.world; p.pos.x -= Math.sin(p.yaw) * m; p.pos.z -= Math.cos(p.yaw) * m; const gy = Math.max(W.topAt?.(p.pos.x, p.pos.z) ?? -1e3, W.topAt?.(p.pos.x - Math.sin(p.yaw) * 60, p.pos.z - Math.cos(p.yaw) * 60) ?? -1e3); p.pos.y = h === undefined ? to.y : gy + h; p.pitch = 0; p.roll = 0; p.vel.set(0, 0, 0); };
  const hit = (e, n) => { if (e?.alive && !e.invuln && e.pos.distanceTo(p.pos) < 900) c.damage(e, n * dt, true); };

    if (A === 'hunt') { const e = S.e; if (!o.bad) { fly(S.seen > 0 ? e.pos : S.last || p.pos.clone().add(new V(200, 0, 0)), undefined); p.pos.y = Math.max(p.pos.y, (c.world.topAt?.(p.pos.x, p.pos.z) ?? 0) + 60); if (S.seen > 0) hit(e, 70); } }
    else if (A === 'silent') { if (o.bad) fly(S.P[Math.min(4, S.i)], 520); else fly(S.P[Math.min(4, S.i)], 20, 105); }
    else if (A === 'tail') { if (o.bad === 'far') fly(new V(-S.q.p.x * 3, 0, -S.q.p.z * 3), 200); else if (o.bad) fly(S.q.p, 60, 220); else if (S.base) { const e = S.L.find(e => e.alive); if (e) { fly(e.pos, 160); hit(e, 160); } } else { const q = S.q.p, d = Math.hypot(q.x - p.pos.x, q.z - p.pos.z); fly(q, 110, d > 560 ? 175 : d < 430 ? 60 : 120); } }
    else if (A === 'board') { const h = S.h; p.pos.set(h.pos.x + 300, h.pos.y + 200, h.pos.z + 500); if (o.bad === 'sink') c.onHull?.(h, 400 * dt); else if (S.ph === 0) hit(S.L.find(e => e.alive), 90); else if (!o.bad) for (const e of c.ents) if (e.fighter && e.team === 'e' && e.alive) hit(e, 60); }
    else if (A === 'chase') { const e = S.e; if (!o.bad) { const d = e.pos.distanceTo(p.pos); fly(e.pos, 70, d > 260 ? p.st.speed * (d > 500 ? 1.35 : 1) : p.st.speed * .8); if (d < 420 && Math.abs(Math.atan2(Math.sin(Math.atan2(-(e.pos.x - p.pos.x), -(e.pos.z - p.pos.z)) - p.yaw), Math.cos(Math.atan2(-(e.pos.x - p.pos.x), -(e.pos.z - p.pos.z)) - p.yaw))) < .25) hit(e, 22); } }
    else if (A === 'blackout') { const e = S.L.find(e => e.alive); if (e) { fly(e.pos, 200); hit(e, 200); } }
    else if (A === 'evac') { const e = c.ents.filter(e => e.fighter && e.team === 'e' && e.alive).sort((a, b) => a.pos.distanceTo(p.pos) - b.pos.distanceTo(p.pos))[0]; if (e && !o.bad) { fly(e.pos, undefined, 190); hit(e, 70); } }
    else if (A === 'steal') { if (!S.got) fly(S.p, 60); else if (!o.bad) fly(S.R[Math.min(2, S.i)], 120, 190); }

};
window.where = name => { const o = []; for (const p of D.PLANETS) p.missions.forEach((m, i) => { if (m.acts?.includes(name)) o.push([p.id, i]); }); return o; };
window.jump = (id, i, act) => { const c = B.start(id, i); for (let q = 0; q < 40; q++) game.step(1 / 30); for (const e of c.ents) if (e.fighter && e.team === 'e') { e.alive = false; c.scene.remove(e.obj); } c.p.entry = 0; c.ai = c.acts.indexOf(act) - 1; c.nextAct(); return c; };
window.task = async (id, i, act, o = {}) => {
  const c = jump(id, i, act), g = game, dt = 1 / 30, p = c.p, V = p.pos.constructor, S = c.S, k0 = c.ai, log = []; let t = 0, took = 0, last = '', nan = 0; const H = c.hurt.bind(c); c.hurt = (n, ...a) => { took += n; }; const note = c.hud.note.bind(c.hud); c.hud.note = m => { log.push(t.toFixed(0) + ' ' + m); note(m); }; const fail = c.fail.bind(c); c.fail = w => { log.push(t.toFixed(0) + ' FAIL ' + w); fail(w); };
  while (g.combat === c && c.phase === 'play' && c.ai === k0 && t < (o.max || 260)) {
    t += dt; if (p.hull < p.st.hull) p.hull = p.st.hull; step(c, act, o);
    g.step(dt); const T = c.objectives().map(q => q.t + (q.clock ? ' [' + q.clock + ']' : '')).join(' / '); if (T.replace(/[\d.:%]+/g, '') !== last) { last = T.replace(/[\d.:%]+/g, ''); log.push(t.toFixed(0) + ' > ' + T); } if (![p.pos.x, p.pos.y, g.camera.position.x].every(Number.isFinite) || c.ents.some(e => !Number.isFinite(e.pos.x + e.pos.y))) { nan = 1; break; } if (t % 5 < dt) await new Promise(f => setTimeout(f));
  }
  const out = { m: id + i, act, t: Math.round(t), done: c.ai > k0 || c.phase === 'won' || c.phase === 'win', phase: c.phase, next: c.acts[c.ai], took: Math.round(took), nan, log: log.slice(-14), left: { mark: !!c.mark, convoyT: !!c.convoyT, foes: c.foes() } }; if (!o.keep && g.combat) g.act.abort(); return out;
};
// dies in the act and comes back from the checkpoint: await back('mars', 1, 'steal')
window.back = async (id, i, act) => {
  const D2 = await import('/src/data.js'), pick = () => { for (let n = 0; n < 1600 && !(game.combat && game.screen === 'combat'); n++) { if (n % 20 === 0) game.act.skip(); game.step(.05); } return game.combat; }; let c = jump(id, i, act); for (let q = 0; q < 90; q++) game.step(1 / 30); const cp = c.cp; c.fail('test'); for (let n = 0; n < 900 && game.screen !== 'result'; n++) { if (n % 30 === 0) game.act.skip(); game.step(.05); } const btn = [...document.querySelectorAll('[data-a]')].map(b => b.dataset.a); if (game.screen !== 'result') return [id, act, 'no result', game.screen]; const go = btn.find(b => b === 'cont') || 'again'; document.querySelector(`[data-a="${go}"]`)?.click(); c = pick(); if (!c) return [id, act, 'no combat', btn.join()]; for (let q = 0; q < 120; q++) game.step(1 / 30); const r = [id, act, 'back in', c.acts[c.ai], 'ents ' + c.ents.length, 'guns off ' + c.ents.filter(e => e.off).length, c.objectives().map(q => q.t).join(' / '), c.mission.ts || '']; if (game.combat) game.act.abort(); return r.join(' | ');
};
// a picture from behind the player with the target in view: view('titan', 1, 'silent', 6)
window.view = (id, i, act, sec = 3, dist = 300, up = 60) => { const c = jump(id, i, act), S = c.S, p = c.p; window.C = c; c.hurt = () => {}; c.fail = () => {}; const at = () => S.q?.p || (act === 'hunt' || act === 'chase' ? S.e.pos : act === 'board' ? S.h.pos : act === 'silent' ? S.L[0].pos : act === 'blackout' ? S.L[0].pos : act === 'evac' ? S.L[0].pos : S.p), W = c.world; const yaw = () => S.q?.yaw ?? (act === 'chase' ? S.e.yaw : -.6); for (let q = 0; q < sec * 30; q++) { const e = at(), y = yaw(); p.pos.set(e.x + Math.sin(y) * dist, Math.max(e.y + up, (W.topAt?.(e.x + Math.sin(y) * dist, e.z + Math.cos(y) * dist) ?? -1e9) + 30), e.z + Math.cos(y) * dist); p.yaw = y; p.pitch = -Math.atan2(p.pos.y - e.y, dist) * .8; p.roll = 0; p.vel.set(0, 0, 0); p.hull = p.st.hull; game.step(1 / 30); } game.render(); return c.objectives().map(q => q.t + ' ' + (q.clock || '')).join(' / '); };
// every mission from launch to the end, player cannot die: await whole('titan', 1)
const NEW = ['hunt', 'silent', 'tail', 'board', 'chase', 'blackout', 'evac', 'steal'];
window.whole = async (id, i, max = 700) => {
  const c = B.start(id, i), g = game, seen = []; if (!c) return `${id}${i} NO START`; let t = 0, w = ''; const H = c.hurt; c.hurt = () => {}; const fail = c.fail.bind(c); c.fail = r => { w = r; fail(r); }; let stall = 0, last = -9;
  while (g.combat === c && t < max && c.phase === 'play') { const A = c.acts[c.ai]; if (c.ai !== last) { last = c.ai; stall = t; seen.push((A || '-') + '@' + Math.round(t)); }
    if (NEW.includes(A) && !(c.gap > 0) && !c.cine) { step(c, A, {}); g.step(1 / 30); t += 1 / 30; } else { B.run(null, 0, { max: 1 }); t += 1; for (const e of c.ents) if (e.team === 'e' && e.alive && !e.invuln && t - stall > 25 && (c.isGoal(e) || e.fighter)) c.damage(e, 130, true); }
    if (c.ents.some(e => !Number.isFinite(e.pos.x + e.pos.y + e.pos.z))) { w = 'NaN'; break; } if (Math.floor(t) % 6 === 0) await new Promise(f => setTimeout(f)); }
  const r = `${id}${i} ${c.phase}${w ? ' (' + w + ')' : ''} ${Math.round(t)}s ${seen.join(' ')}`; for (let n = 0; n < 500 && g.combat === c; n++) { if (n % 30 === 0) g.act.skip(); g.step(.05); } if (g.combat) g.act.abort(); return r;
};
