// Spoken lines. A line without a recording is simply a subtitle, so the game works with none, some or all of them.
import { save } from './save.js';
import { audioOut } from './audio.js';
import { voiceId, charOf } from './speech.js';
const URLS = Object.fromEntries(Object.entries(import.meta.glob('../voices/*.{mp3,wav}', { query: '?url', import: 'default', eager: true })).map(([p, u]) => [p.match(/([^/]+)\.\w+$/)[1], u]));
const INFO = Object.values(import.meta.glob('../voices/index.json', { import: 'default', eager: true }))[0] || {};
export const voiceCount = Object.keys(URLS).length;
// How each kind of channel sounds. lo and hi: what the speaker lets through. grit: how hard it is driven. hiss: open-channel noise. wob: an unsteady signal.
const KIND = {
  deck: { lo: 150, hi: 7600, grit: 1.1, hiss: 0, mid: 1.5 },          // on the ship with you
  cockpit: { lo: 330, hi: 4300, grit: 2.2, hiss: .010, mid: 5 },      // a helmet microphone
  far: { lo: 430, hi: 3100, grit: 2.8, hiss: .022, mid: 5, wob: .22 }, // a long way off
  hostile: { lo: 290, hi: 3500, grit: 3.6, hiss: .014, mid: 6, wob: .1 },
  close: { lo: 95, hi: 9000, grit: 1, hiss: .004, mid: 0 },           // Dray. No distance at all, and that is what is wrong with it
};
const ROLE = { park: 'deck', vale: 'deck', miller: 'cockpit', reyes: 'cockpit', control: 'far', sabre: 'far', sato: 'cockpit', resolute: 'far', oduya: 'far', 'kestrel-bay': 'far', lark: 'far', cobalt: 'cockpit', 'amber-five': 'far', wingman: 'cockpit', dray: 'close' };
// Eighteen pilots, four actors: a small change of speed keeps them apart.
const PITCH = { hollow: .97, rime: .95, undertow: 1.03, gravewing: .94, 'pale-halo': 1, splinter: 1.05, smog: .93, regent: .96, cinder: 1.02, fracture: 1.04, stormcaller: .97, corona: 1, vitriol: .96, tidebreaker: .98, usurper: 1, fear: 1.03, terror: .98, warlord: .95, sabre: .95 };
const buf = new Map(), wait = new Map(); let live = [], held = false, bus = null, comp = null, noise = null, meter = null, lvl = new Uint8Array(64);
const pitch = who => PITCH[charOf(who)] || 1;
function setup() {
  const A = audioOut(); if (!A || bus) return A; const c = A.ctx; bus = c.createGain(); comp = c.createDynamicsCompressor(); comp.threshold.value = -24; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .16; meter = c.createAnalyser(); meter.fftSize = 128;
  bus.connect(comp).connect(meter).connect(c.destination); const n = noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = n.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return A;
}
const curve = k => { const n = 1024, o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = Math.tanh((i / (n - 1) * 2 - 1) * k) / Math.tanh(k); return o; }, curves = {};
function load(id) { // decoded once, kept until there are too many
  if (buf.has(id)) return Promise.resolve(buf.get(id)); if (wait.has(id)) return wait.get(id); const A = setup(); if (!A || !URLS[id]) return Promise.resolve(null);
  const p = fetch(URLS[id]).then(r => r.arrayBuffer()).then(a => A.ctx.decodeAudioData(a)).then(b => { b.gainTo = level(b); b.head = head(b); buf.set(id, b); if (buf.size > 90) buf.delete(buf.keys().next().value); return b; }).catch(() => null).finally(() => wait.delete(id)); wait.set(id, p); return p;
}
// every recording ends up equally loud, whoever made it, and starts on the first word
const level = b => { const d = b.getChannelData(0), n = b.sampleRate * .05 | 0; const L = []; for (let i = 0; i + n < d.length; i += n) { let e = 0; for (let j = 0; j < n; j++) e += d[i + j] ** 2; L.push(e / n); } L.sort((x, y) => y - x); const r = Math.sqrt(L.slice(0, Math.max(1, L.length * .4 | 0)).reduce((x, y) => x + y, 0) / Math.max(1, L.length * .4 | 0)); return Math.min(8, .13 / (r || .13)); };
const head = b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .012) i++; return Math.max(0, Math.min(.6, i / b.sampleRate - .03)); };
export const prepare = lines => { for (const [who, text] of lines) if (who && typeof text === 'string') load(voiceId(who, text)); };
export const lengthOf = (who, text) => { const id = voiceId(who, text); if (!URLS[id] || !save.settings.sound || !(save.settings.voice > 0)) return 0; const b = buf.get(id); return ((b ? b.duration - b.head : INFO[id]?.d) || 0) / pitch(who); };
function start(v, at) {
  const { ctx: c } = audioOut(), t = c.currentTime, K = KIND[ROLE[charOf(v.who)] || 'hostile'], N = []; const mk = (n, f) => { f(n); N.push(n); return n; }, F = (type, f, q = .7, g = 0) => mk(c.createBiquadFilter(), n => { n.type = type; n.frequency.value = f; n.Q.value = q; n.gain.value = g; });
  const s = v.src = c.createBufferSource(); s.buffer = v.b; s.playbackRate.value = pitch(v.who); const pre = mk(c.createGain(), n => { n.gain.value = v.b.gainTo; }), sh = mk(c.createWaveShaper(), n => { n.curve = curves[K.grit] ||= curve(K.grit); n.oversample = '2x'; }), out = v.out = mk(c.createGain(), n => { n.gain.value = 0; }), pan = mk(c.createStereoPanner(), n => { n.pan.value = v.pan; });
  let o = s; for (const n of [F('highpass', K.lo), F('highpass', K.lo, .5), pre, sh, F('peaking', 1900, .8, K.mid), F('lowpass', K.hi), F('lowpass', K.hi * 1.15), out, pan]) { o.connect(n); o = n; } o.connect(bus);
  const g = save.settings.voice * 1.5; out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(g, t + .012); v.g = g; v.from = t - at / s.playbackRate.value;
  if (K.hiss) { const h = v.hiss = c.createBufferSource(); h.buffer = noise; h.loop = true; const hg = c.createGain(); hg.gain.value = K.hiss * 2.4; const hf = c.createBiquadFilter(); hf.type = 'bandpass'; hf.frequency.value = 2300; hf.Q.value = .5; h.connect(hf).connect(hg).connect(out); h.start(t); }
  if (K.wob) { const w = v.wob = c.createOscillator(), wg = c.createGain(); w.frequency.value = 5.3; wg.gain.value = K.wob * g * .5; w.connect(wg).connect(out.gain); w.start(t + .05); }
  s.start(t, v.b.head + at); s.onended = () => { if (v.src === s && !v.parked) done(v); }; if (K.hiss && !at) squelch(c, t, .5); }
// the click of a channel opening and closing
function squelch(c, t, v) { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = .8; g.gain.setValueAtTime(v * save.settings.voice * .5, t); g.gain.exponentialRampToValueAtTime(.0008, t + .045); s.connect(f).connect(g).connect(bus); s.start(t, Math.random(), .06); }
function done(v, cut) { if (v.over) return; v.over = true; live = live.filter(x => x !== v); const A = audioOut(); if (v.out && A) { const t = A.ctx.currentTime; v.out.gain.cancelScheduledValues(t); v.out.gain.setTargetAtTime(0, t, cut ? .018 : .01); if (v.hiss) squelch(A.ctx, t + .03, .4); for (const n of [v.src, v.hiss, v.wob]) try { n?.stop(t + .12); } catch { /* already over */ } } duck(); }
const duck = () => audioOut()?.duck(live.length && !held ? .5 : 1);
export const speaking = () => live.length > 0 && !held;
// Starts a line. The answer is how long it lasts, or 0 when there is no recording.
export function speak(who, text, { pan = 0, over = false } = {}) {
  const d = lengthOf(who, text); if (!URLS[voiceId(who, text)] || !save.settings.sound || !(save.settings.voice > 0) || !setup()) return 0; if (!over) hush(); while (live.length > 2) done(live[0], true);
  const v = { who, pan, t: performance.now() }; live.push(v); duck(); load(voiceId(who, text)).then(b => { if (v.over) return; if (!b || performance.now() - v.t > 900 && !held) return done(v); v.b = b; if (held) v.parked = 0; else start(v, 0); }); return d || 2.5;
}
export function hush() { for (const v of [...live]) done(v, true); }
export function holdVoices(h) { // the pause screen stops people mid-word and lets them finish afterwards
  if (h === held) return; held = h; const A = audioOut(); if (A) for (const v of live) { if (h && v.src) { v.parked = Math.max(0, (A.ctx.currentTime - v.from) * v.src.playbackRate.value); for (const n of [v.src, v.hiss, v.wob]) try { n?.stop(); } catch { /* over */ } } else if (!h && v.b && v.parked !== undefined) { const at = v.parked; v.parked = undefined; if (at < v.b.duration - v.b.head) start(v, at); else done(v); } } duck();
}
// 0 to 1, for the signal bars beside the name
export const loudness = () => { if (!meter || !live.length) return 0; meter.getByteTimeDomainData(lvl); let m = 0; for (const x of lvl) m = Math.max(m, Math.abs(x - 128)); return Math.min(1, m / 70); };
