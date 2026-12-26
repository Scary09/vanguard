// The pictures on the main menu buttons. They are photographs of the real models, taken once: your ship with its upgrades, your carrier as it is now, the next world.
import * as THREE from 'three';
import { buildShip, setThrust } from './models.js';
import { rig, fit } from './rig.js';
import { buildMothership } from './cities.js';
import { buildPlanet } from './models.js';
import { planetMaps } from './planets.js';
import { save, nextMission } from './save.js';
import canyon from './canyon.webp';
const V = THREE.Vector3, W = 340, H = 220, shots = new Map(); let R = null, E = null, busy = false;
export const portraitSetup = (renderer, env) => { R = renderer; E = env; };
const level = () => JSON.stringify(save.mother);
const key = { hangar: () => 'hangar' + save.ship + JSON.stringify(save.owned[save.ship].up), mother: () => 'mother' + level(), map: () => 'map' + (nextMission()?.[0].id || 'mars'), run: () => 'run' };
const aces = v => { v *= .92; return Math.min(1, Math.max(0, v * (2.51 * v + .03) / (v * (2.43 * v + .59) + .14))); }, srgb = v => v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055;
function stage(kind) {
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, W / H, .1, 9000), sun = new THREE.DirectionalLight('#fff1dc', 5), rim = new THREE.DirectionalLight('#8fc4e8', 2.2); S.environment = E; S.environmentIntensity = .8; S.add(sun, rim);
  if (kind === 'hangar') { const o = fit(rig(buildShip(save.ship), save.ship), save.ship, save.owned[save.ship].up); setThrust(o, .5); S.add(o); const b = new THREE.Box3().setFromObject(o), s = b.getSize(new V()).length(); sun.position.set(-4, 7, -5); rim.position.set(6, 3, 6); cam.position.set(-.86, .36, -1.02).normalize().multiplyScalar(s * .98); cam.lookAt(s * .02, s * .015, -s * .07); }
  if (kind === 'mother') { S.add(buildMothership(save.mother)); sun.position.set(-5, 6, -4); rim.position.set(6, 1, 5); cam.position.set(-520, 150, -900); cam.fov = 28; cam.lookAt(18, 40, -150); }
  if (kind === 'map') { const p = nextMission()?.[0]; if (!p) return null; S.environmentIntensity = .06; const o = buildPlanet(p, 1, 64); o.rotation.y = .6; S.add(o); rim.intensity = .25; sun.intensity = 4.2; sun.position.set(-5, 3, 4.5); rim.position.set(5, -2, -3); cam.position.set(0, .1, 4.3); cam.lookAt(-.72, .3, 0); }
  cam.updateProjectionMatrix(); return { S, cam };
}
function shoot(kind) {
  const T = stage(kind); if (!T) return null; const rt = new THREE.WebGLRenderTarget(W * 2, H * 2, { type: THREE.HalfFloatType, samples: 4 }), old = R.getRenderTarget(), col = R.getClearColor(new THREE.Color()), al = R.getClearAlpha(), px = new Uint16Array(W * H * 16);
  R.setClearColor(0, 0); R.setRenderTarget(rt); R.clear(); R.render(T.S, T.cam); R.readRenderTargetPixels(rt, 0, 0, W * 2, H * 2, px); R.setRenderTarget(old); R.setClearColor(col, al); rt.dispose();
  const c = document.createElement('canvas'); c.width = W * 2; c.height = H * 2; const g = c.getContext('2d'), I = g.createImageData(W * 2, H * 2), f = THREE.DataUtils.fromHalfFloat, lut = new Uint8ClampedArray(65536); for (let i = 0; i < 31744; i++) lut[i] = srgb(aces(f(i))) * 255;
  for (let y = 0; y < H * 2; y++) for (let x = 0; x < W * 2; x++) { const a = ((H * 2 - 1 - y) * W * 2 + x) * 4, b = (y * W * 2 + x) * 4; I.data[b] = lut[px[a]]; I.data[b + 1] = lut[px[a + 1]]; I.data[b + 2] = lut[px[a + 2]]; I.data[b + 3] = Math.min(1, f(px[a + 3])) * 255; } g.putImageData(I, 0, 0); return c.toDataURL('image/webp', .9);
}
// The address of a picture if it has been taken. Otherwise it is taken shortly, one at a time, and put into the button when it is ready.
export function portrait(kind) { if (kind === 'run') return canyon; const u = shots.get(key[kind]()); if (!u) queue(); return u || ''; }
function queue() {
  if (busy || !R) return; busy = true; setTimeout(() => { busy = false; for (const kind of ['map', 'hangar', 'mother']) { const k = key[kind](); if (shots.has(k)) continue; if (kind === 'map') { const p = nextMission()?.[0], m = p && planetMaps(p); if (m && !m.ok) { m.ready.then(queue); continue; } } for (const o of shots.keys()) if (o.startsWith(kind)) shots.delete(o); let u = null; try { u = shoot(kind); } catch { /* the button keeps its plain background */ } shots.set(k, u); const im = document.querySelector(`.tile.t-${kind} img`); if (im && u) { im.src = u; im.classList.add('shot'); } return queue(); } }, 60);
}
