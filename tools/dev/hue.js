// How a song's notes lean: strength of each of the 12 notes, and whether major or minor fits best. await hue(url)
window.hue = async url => {
  const A = await new OfflineAudioContext(1, 1, 11025).decodeAudioData(await (await fetch(url)).arrayBuffer()), d = A.getChannelData(0), sr = A.sampleRate, C = Array(12).fill(0), N = 4096;
  for (let s = sr * 15; s + N < d.length; s += sr * 2 | 0) for (let m = 48; m < 84; m++) { const w = 2 * Math.PI * 440 * 2 ** ((m - 69) / 12) / sr, k = 2 * Math.cos(w); let a = 0, b = 0; for (let i = 0; i < N; i++) { const t = d[s + i] * (.5 - .5 * Math.cos(6.28319 * i / N)) + k * a - b; b = a; a = t; } C[m % 12] += Math.sqrt(Math.max(0, a * a + b * b - k * a * b)); }
  const MA = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], MI = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17], T = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], z = v => { const m = v.reduce((a, b) => a + b) / 12, s = Math.hypot(...v.map(x => x - m)); return v.map(x => (x - m) / s); }, c = z(C), out = [];
  for (const [n, P] of [['major', z(MA)], ['minor', z(MI)]]) for (let r = 0; r < 12; r++) out.push([T[r] + ' ' + n, +P.reduce((a, p, i) => a + p * c[(i + r) % 12], 0).toFixed(2)]); return out.sort((a, b) => b[1] - a[1]).slice(0, 3);
};
