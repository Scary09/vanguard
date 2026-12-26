// Is there always a way through the endless run? Lays real course at a given distance and searches every line a player could fly, steering at 80% and jumping. await runway(km, metres, tries)
window.runway = async (km, len = 9000, tries = 3, raw) => {
  const W = await import('/src/runworld.js'), { Track } = await import('/src/runtrack.js'), g = game; if (!g.run) { g.act.run(); g.step(.02); g.run.over = true; } const crowd = g.run.crowd, res = { km, dead: [], rows: 0 };
  for (let n = 0; n < tries; n++) {
    const obs = [], R = { d: km * 1000, seen: { hop: 1 }, hint() {}, drop() {}, get leg() { return this.d / 25000 | 0; }, get pace() { return 240 + 230 * (1 - Math.exp(-this.d / 20000)); }, place(o) { o.kind = T.kind; obs.push(o); } }, T = new Track(R); let z = 600; while (z < len) { R.d = km * 1000 + z; z += T.next(-z); res.rows++; }
    const real = obs.filter(o => !o.ghost && crowd.L[o.s].solid), DX = 4, NX = 73, X = i => -144 + i * DX, spd = 240 + 230 * (1 - Math.exp(-(km * 1000 + len / 2) / 20000)), side = (230 + (spd - 200) * .15) * .8, DZ = 6, step = side * DZ / spd / DX, JL = Math.round(1.03 * spd / DZ), yOf = j => { const t = j * DZ / spd; return 9 + 90 * t - 87.5 * t * t; };
    const S = []; for (let k = 0; k * DZ < len; k++) S.push([]); for (const o of real) { const a = Math.max(0, Math.floor((-o.z - o.dep / 2 - 10) / DZ)), b = Math.min(S.length - 1, Math.ceil((-o.z + o.dep / 2 + 10) / DZ)); for (let k = a; k <= b; k++) S[k].push(o); }
    const free = (k, i, y) => { const x = X(i); for (const o of S[k]) { const rz = o.z + k * DZ; if (Math.abs(rz) > o.dep / 2 + 3.5) continue; const hw = o.w / 2 * (W.SHAPES[o.s].land || o.s === 'crystal' || o.s === 'ruin' ? .74 : .96) + 4.4 + o.mv; if (Math.abs(o.x - x) >= hw || y - 1.6 >= o.h) continue; if (raw || o.mv) return false; if (W.touches({ ...o, z: rz }, crowd.L[o.s].solid, x, y, 0, 0)) return false; } return true; };
    // state: ground reach plus one layer per moment of a jump
    let G = new Uint8Array(NX).fill(1), J = Array.from({ length: JL + 1 }, () => new Uint8Array(NX)), acc = 0; for (let k = 100 / DZ | 0; k < S.length; k++) {
      acc += step; const m = acc | 0; acc -= m; const spread = (A, y) => { const B = new Uint8Array(NX); for (let i = 0; i < NX; i++) { let on = 0; for (let j = Math.max(0, i - m); j <= Math.min(NX - 1, i + m); j++) if (A[j]) { on = 1; break; } if (on && free(k, i, y)) B[i] = 1; } return B; };
      const N = [new Uint8Array(NX)], G2 = spread(G, 9); for (let j = 1; j <= JL; j++) N.push(spread(j === 1 ? G : J[j - 1], Math.max(9, yOf(j)))); for (let i = 0; i < NX; i++) if (N[JL][i]) G2[i] = 1; N[JL] = new Uint8Array(NX); G = G2; J = N;
      if (!G.some(v => v) && !J.some(a => a.some(v => v))) { const near = S[k].filter(o => Math.abs(o.z + k * DZ) < 60); res.dead.push([Math.round(km * 1000 + k * DZ), near[0]?.kind, near.map(o => `${o.s}@${Math.round(o.x)}w${Math.round(o.w)}`).join(' ')]); G.fill(1); k += 120 / DZ | 0; }
    } await new Promise(f => setTimeout(f));
  } return res;
};
