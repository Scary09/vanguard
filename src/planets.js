// Planet surfaces are painted in the background. A world shows its plain colour until its picture is ready, so nothing waits for it.
import * as THREE from 'three';
const lite = matchMedia('(pointer: coarse)').matches, W = lite ? 768 : 1024, FLAT = new Set(['jupiter', 'saturn', 'uranus', 'neptune', 'venus', 'titan']), cache = {}, wait = []; let free = [], started = false;
function start() { started = true; for (let i = 0; i < ((navigator.hardwareConcurrency || 2) > 4 ? 2 : 1); i++) try { const w = new Worker(new URL('./planet-worker.js', import.meta.url), { type: 'module' }); w.onmessage = e => { done(e.data); free.push(w); next(); }; w.onerror = () => { const c = cache[w.job]; if (c && !c.ok) slow(c.p); }; free.push(w); } catch { /* painted here instead */ } }
const slow = async p => done({ id: p.id, ...(await import('./planet-paint.js')).paint(p, W) });
function next() { while (wait.length) { if (!free.length) return; const c = wait.shift(), w = free.pop(); w.job = c.p.id; w.postMessage({ p: c.p, w: W }); } }
function fill(t, px) { const c = t.image; t.dispose(); c.width = W; c.height = W / 2; c.getContext('2d').putImageData(new ImageData(px, W, W / 2), 0, 0); t.needsUpdate = true; }
export const painted = () => { const L = Object.values(cache); return L.length ? L.filter(c => c.ok).length / L.length * (ready.length ? .95 : 1) : 1; };
export const chip = { put: null }; const ready = []; let busy = false; // pictures go to the graphics chip one at a time, never several in one frame
function done(o) { const c = cache[o.id]; if (c.ok) return; c.ok = true; ready.push(() => { fill(c.map, o.map); chip.put?.(c.map); }, () => { if (o.normal) { fill(c.normal, o.normal); chip.put?.(c.normal); } c.go(); }); if (!busy) { busy = true; hand(); } }
function hand() { const f = ready.shift(); if (!f) { busy = false; return; } f(); setTimeout(hand, 50); }
const blank = (col, srgb) => { const c = document.createElement('canvas'); c.width = 4; c.height = 2; const g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, 4, 2); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
export function planetMaps(p) {
  let c = cache[p.id]; if (c) { const i = wait.indexOf(c); if (i > 0) wait.unshift(wait.splice(i, 1)[0]); return c; } // asked for again: it is about to be seen, so it goes first
  if (!started) start(); c = cache[p.id] = { p: { id: p.id, level: p.level, colors: p.colors }, ok: false, map: blank(p.colors[1], true), normal: FLAT.has(p.id) ? null : blank('rgb(128,128,255)') }; c.ready = new Promise(r => { c.go = r; }); if (free.length || wait.length || started && workers()) { wait.push(c); next(); } else slow(c.p); return c;
}
const workers = () => typeof Worker !== 'undefined';
