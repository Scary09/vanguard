// Endless run hits against what is on screen. await runfair(): per obstacle, how many of the old box hits and the new outline hits have no visible contact between ship and obstacle.
window.runfair = async (N = 700) => {
  const T = await import('/node_modules/.vite/deps/three.js'), W = await import('/src/runworld.js'), g = game; if (!g.run) { g.act.run(); g.step(.02); } const r = g.run, out = {}; r.over = true;
  const pts = []; r.ship.position.set(0, 0, 0); r.ship.rotation.set(0, 0, 0); r.ship.updateMatrixWorld(true); const v = new T.Vector3(), box = new T.Box3(); r.ship.traverse(o => { if (!o.isMesh || o.material.blending === T.AdditiveBlending || !o.visible) return; const P = o.geometry.attributes.position; for (let i = 0; i < P.count; i += 2) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); box.expandByPoint(v); if (Math.abs(v.y) < 5) pts.push([v.x, v.y, v.z]); } }); const seen = new Set(), Q = pts.filter(p => { const k = p.map(q => Math.round(q / 1.2)).join(); return !seen.has(k) && seen.add(k); });
  for (const s of ['tower', 'silo', 'ruin', 'rock', 'crystal', 'pillar', 'wall', 'mover', 'low']) {
    const D = W.SHAPES[s], L = r.crowd.L[s], fine = W.outline(L.body.geometry, D, .8); let old = 0, oldBad = 0, nu = 0, nuBad = 0, lost = 0;
    for (let i = 0; i < N; i++) { const k = .72 + Math.random() * .43, w = D.w * k, h = D.h * k, dep = D.d * k, o = { s, w, h, dep, sx: k, sy: k, sz: k, yaw: D.land ? Math.random() * 6 : 0, x: 0, z: (Math.random() - .5) * (dep + 6) }, x = (Math.random() - .5) * (w + 16), y = s === 'low' ? 9 + Math.random() * 10 : 9, C = Math.cos(o.yaw), S = Math.sin(o.yaw);
      const half = w / 2 * (D.land || s === 'crystal' || s === 'ruin' ? .74 : .96) + 4.4, a = Math.abs(x) < half && Math.abs(o.z) <= dep / 2 + 3.5 && y - 1.6 < h; if (!a) continue; old++;
      const vis = Q.some(([px, py, pz]) => { const ax = x + px, az = pz - o.z; return fine((C * ax - S * az) / k, (y + py) / k, (S * ax + C * az) / k); }), b = W.touches(o, L.solid, x, y, 0, 0); if (!vis) oldBad++; if (b) { nu++; if (!vis) nuBad++; } else if (vis) lost++; }
    out[s] = { oldHits: old, oldPhantom: Math.round(oldBad / old * 100) + '%', newPhantom: Math.round(nuBad / Math.max(1, nu) * 100) + '%', forgiven: Math.round(lost / old * 100) + '%' }; await new Promise(f => setTimeout(f));
  }
  g.act.abort?.(); return { ship: [box.min.toArray(), box.max.toArray()].map(a => a.map(q => +q.toFixed(1))), out };
};
