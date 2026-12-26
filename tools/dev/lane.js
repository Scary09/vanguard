// Flies every space mission's launch hands-off and lists anything within reach of the ship. await lane(true) skips the clearing, to compare.
window.lane = async (raw) => {
  const S = await import('/src/save.js'), { CHAPTERS, DEFEND } = await import('/src/data.js'), { Combat } = await import('/src/combat.js'), g = game, out = {}; const ids = ['pluto', 'triton', 'neptune', 'miranda', 'uranus', 'enceladus', 'titan', 'saturn', 'io', 'europa', 'jupiter', 'mercury', 'venus', 'luna', 'earth', 'phobos', 'deimos', 'mars'];
  const jobs = ids.flatMap(id => S.world(id).missions.filter(m => m.kind === 'space').map(m => [id + ' ' + m.name, S.world(id), m])); jobs.push(['defend', S.homeWorld(), DEFEND]);
  const hold = Combat.prototype.clearLane; if (raw) Combat.prototype.clearLane = () => {};
  for (const [n, planet, mission] of jobs) for (let k = 0; k < 1; k++) {
    const hud = new Proxy({}, { get: () => () => {}, set: () => true }), c = new Combat({ planet, mission, camera: g.camera.clone(), hud, env: null, lite: false, onEnd() {} }), W = c.world, p = c.p.pos.clone(), d = c.p.fwd.clone(), L = [];
    for (let s = 0; s < 1700; s += 10) { const q = p.clone().addScaledVector(d, s); const a = W.rock(q, 12); if (a) L.push('rock@' + s); if (W.block(q, 12)) L.push('wreck@' + s); for (const e of c.caps) if (e.alive && c.inBox(e, q, 5, p.clone())) L.push('ship@' + s); }
    if (L.length) out[n] = [L.length, L[0], L.at(-1)]; c.dispose?.(); await new Promise(r => setTimeout(r));
  }
  Combat.prototype.clearLane = hold; return { checked: jobs.length, blocked: out };
};
