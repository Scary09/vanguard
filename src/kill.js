// A mothership dies. One filmed sequence: the reactor goes, fire runs the length of the hull, the light is drawn in,
// and the ship breaks in two. It ends behind your own ship without a cut, so you are flying again before you notice.
import * as THREE from 'three';
import { Tracers, col } from './fx.js';
import { Rig, smooth, track, wob } from './motion.js';
import { lens } from './post.js';
import { animate } from './rig.js';
import { setThrust } from './models.js';
import { cine, hush, muffle, sfx } from './audio.js';
import { clearSubs } from './subs.js';
const V = THREE.Vector3, Y = new V(0, 1, 0), clamp = THREE.MathUtils.clamp, rand = (a, b) => a + Math.random() * (b - a), _a = new V(), _b = new V(), _c = new V(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _s = new V();
const FLANK = 1.2, WIDE = 3.25, BREAK = 4.75, HOME = 7.5, END = 10.7; // when each shot starts, and when the hull lets go

/* the hull, cut along a torn line. Both halves share these uniforms; each half throws away the other side. */
const GLSL = `uniform float cutZ,cutS,heat,crack,cs;uniform vec3 core;varying vec3 vShip;
float kh(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);}
float kn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(kh(i),kh(i+vec3(1,0,0)),f.x),mix(kh(i+vec3(0,1,0)),kh(i+vec3(1,1,0)),f.x),f.y),mix(mix(kh(i+vec3(0,0,1)),kh(i+vec3(1,0,1)),f.x),mix(kh(i+vec3(0,1,1)),kh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float tear(vec3 p){vec3 q=p/cs;return p.z-cutZ+((kh(vec3(floor(q.xy*.085),1.))-.5)*30.+(kh(vec3(floor(q.xy*.22),5.))-.5)*11.+sin(q.x*.05+q.y*.03)*12.)*cs;}`;
const mats = new Map();
function cutMat(m, u) {
  const k = m.uuid + u.id; if (mats.has(k)) return mats.get(k); const c = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey(), lit = !m.isMeshBasicMaterial; c.side = THREE.DoubleSide;
  c.onBeforeCompile = (s, r) => {
    was?.call(m, s, r); Object.assign(s.uniforms, u.v); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 toShip;varying vec3 vShip;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShip=(toShip*modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfloat td=tear(vShip)*cutS;if(td<0.)discard;');
    const glow = `{float n=kn(vShip/cs*.16),n2=kn(vShip/cs*.05+7.);float edge=exp(-td/(5.*cs))*1.6+exp(-td/(26.*cs))*.35*n;vec3 hot=mix(vec3(1.,.16,.02),vec3(1.,.72,.34),clamp(edge*.8+n*.3-.2,0.,1.));
      float far=distance(vShip,core)/cs,vein=smoothstep(.035,.0,abs(n2-.5))*smoothstep(.25,.6,n)*smoothstep(crack,crack-70.,far);
      OUT+=hot*edge*heat*3.4*(.55+.75*n)+vec3(1.,.3,.06)*vein*2.6*min(1.,crack*.01);
      if(!gl_FrontFacing)OUT=mix(vec3(.05,.012,.004),vec3(1.,.34,.07)*2.2,exp(-td/(38.*cs))*(.35+.9*n)*heat);}`;
    s.fragmentShader = lit ? s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + glow.replace(/OUT/g, 'totalEmissiveRadiance') + 'if(!gl_FrontFacing)diffuseColor.rgb*=.12;') : s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight*=1.-min(1.,crack*.0022);${glow.replace(/OUT/g, 'outgoingLight')}\n#include <opaque_fragment>`);
  };
  c.customProgramCacheKey = () => key + 'cut' + lit; mats.set(k, c); return c;
}
const solidMesh = o => o.isMesh && !o.isInstancedMesh && !Array.isArray(o.material) && (o.material.isMeshStandardMaterial || o.material.isMeshBasicMaterial) && o.material.blending === THREE.NormalBlending;
const shown = (o, top) => { for (let k = o; k; k = k.parent) { if (!k.visible) return false; if (k === top) return true; } return true; };
// the same hull drawn from its own geometry, so nothing is copied but the list of parts
export function half(roots, base, u) { const g = new THREE.Group(), inv = new THREE.Matrix4().copy(base).invert(); for (const [root, skip] of roots) root.traverse(o => { if (!solidMesh(o) || !shown(o, root) || skip?.has(o)) return; const m = new THREE.Mesh(o.geometry, cutMat(o.material, u)); m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(inv, o.matrixWorld); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.frustumCulled = false; g.add(m); }); return g; }
export const uni = (id, sgn, z, cs, core, shared) => ({ id, v: { cutZ: { value: z }, cutS: { value: sgn }, cs: { value: cs }, core: { value: core }, toShip: { value: new THREE.Matrix4() }, ...shared } });
// light that bursts out of the wound as long uneven rays
const burstMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, o: { value: 0 }, c: { value: new THREE.Color('#ff9a4a') } }, vertexShader: 'varying vec2 p;void main(){p=uv*2.-1.;vec4 m=modelViewMatrix*vec4(0.,0.,0.,1.);m.xy+=position.xy*vec2(length(modelMatrix[0].xyz));gl_Position=projectionMatrix*m;}',
  fragmentShader: 'varying vec2 p;uniform float k,o;uniform vec3 c;float h(float n){return fract(sin(n*91.7)*43758.5);}float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(h(i),h(i+1.),f);}void main(){float r=length(p),a=atan(p.y,p.x)*.15915+.5;float A=n1(a*120.+k*1.7)*n1(a*41.-k*.8+9.);float len=.25+.75*n1(a*30.+3.);float ray=smoothstep(.3,.75,A)*smoothstep(len,.0,r);float g=exp(-r*r*26.);gl_FragColor=vec4((c*ray*.9+vec3(1.,.8,.55)*g*1.2)*o*smoothstep(1.,.75,r),1.);}' });

let warm = null;
// called when the reactor opens, so the graphics card has everything ready before it is needed
export function warmKill(c, B) {
  if (warm?.B === B) return warm; const g = new THREE.Group(), cap = B.cap, core = new V(), shared = { heat: { value: 0 }, crack: { value: 0 } }; cap.obj.updateMatrixWorld(true); const cs = cap.box[2] / 250, U = [uni('A', 1, 0, cs, core, shared), uni('B', -1, 0, cs, core, shared)]; mats.clear();
  for (const u of U) g.add(half([[cap.obj]], cap.obj.matrixWorld, u)); const burst = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), burstMat()); burst.frustumCulled = false; burst.renderOrder = 6;
  const N = c.fx.lite ? 60 : 130, plate = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .18, .7), new THREE.MeshStandardMaterial({ color: '#4a4642', roughness: .8, metalness: .5, emissive: '#ff4a12', emissiveIntensity: .5 }), N); plate.frustumCulled = false; const sparks = new Tracers(c.scene, c.fx.lite ? 90 : 220); for (let i = 0; i < sparks.n; i++) sparks.hide(i); sparks.flush();
  g.add(burst, plate); g.visible = false; c.scene.add(g); c.warm?.(g); c.scene.remove(g); return warm = { B, U, shared, core, cs, burst, plate, sparks };
}

export function killScene(c, B, e) {
  const W = warmKill(c, B), cap = B.cap, { cs, shared, U, burst, plate, sparks } = W, [bx, by, bz] = cap.box, p = c.p, fx = c.fx, cam = c.camera, lite = fx.lite; warm = null;
  const wp = (x, y, z, o = new V()) => o.set(x, y, z).applyAxisAngle(Y, cap.yaw).add(cap.pos), dirW = (x, y, z, o = new V()) => o.set(x, y, z).applyAxisAngle(Y, cap.yaw), loc = q => _c.copy(q).sub(cap.pos).applyAxisAngle(Y, -cap.yaw).clone();
  const R = e.pos.clone(), rl = loc(R), cutZ = clamp(rl.z, -bz * .35, bz * .3), side = loc(p.pos).x < 0 ? -1 : 1, C = wp(0, 0, cutZ), u = cs, ground = c.space ? -1e9 : Math.max(c.world.heightAt(C.x, C.z), 0);
  // swap the live ship for its two halves
  e.obj.removeFromParent(); cap.obj.updateMatrixWorld(true); const flames = new Set(); for (const f of cap.obj.userData.flames || []) flames.add(f); const mounts = c.ents.filter(o => o.mount && o.alive && o !== e), out = mounts.filter(o => { for (let k = o.obj; k; k = k.parent) if (k === cap.obj) return false; o.obj.updateMatrixWorld(true); return true; });
  const roots = [[cap.obj, flames], ...out.map(o => [o.obj])], sc = cap.obj.scale.x, base = new THREE.Matrix4().compose(cap.obj.position, cap.obj.quaternion, _s.setScalar(1)), H = U.map((k, i) => { k.v.cutZ.value = cutZ; k.v.cs.value = cs; const g = new THREE.Group(), n = half(roots, base, k); n.position.set(0, 0, -cutZ); g.add(n); c.scene.add(g); return { g, n, k, off: 0, v: 0, tilt: 0, w: 0, sink: 0, s: i ? 1 : -1 }; });
  // the side of the tear each half keeps: front is -z
  U[0].v.cutS.value = -1; U[1].v.cutS.value = 1; W.core.copy(rl); cap.obj.visible = false; for (const o of out) o.obj.visible = false; c.scene.add(burst, plate); burst.position.copy(C); burst.scale.setScalar(bz * 1.5); const pc = Array.from({ length: plate.count }, () => ({ p: new V(), v: new V(), r: new V(rand(0, 6), rand(0, 6), rand(0, 6)), w: new V(rand(-3, 3), rand(-3, 3), rand(-3, 3)), s: 0 })), sp = Array.from({ length: sparks.n }, () => ({ p: new V(), v: new V(), t: 0 })); let si = 0; plate.visible = false;
  const spray = (at, n, v, dir) => { for (let i = 0; i < n; i++) { const q = sp[si = (si + 1) % sp.length]; q.p.copy(at); q.v.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); if (dir) q.v.addScaledVector(dir, 1.3); q.v.multiplyScalar(v * rand(.35, 1.1)); q.t = q.T = rand(.7, 1.9); } };
  const boom = (q, s, v = .8) => { fx.explode(q, s); sfx(s > 3 ? 'bigboom' : 'boom', v); };

  const rig = new Rig(), stay = p.pos.clone(), h = new V(), sd = new V(); let T = 0, shot = 0, rate = 1, next = 0, burn = 0, broke = false, second = false, done = false, yaw = p.yaw, wob0 = 0, fade = 0; const ev = {}, once = (k, t, f) => { if (!ev[k] && T >= t) { ev[k] = 1; f(); } };
  c.killing = { skip: () => { if (T > .4 && !done) { hush(); finish(true); } }, then: null }; for (const m of c.missiles) if (m.foe) m.life = 0; for (const o of c.ents) if (o.fighter && o.team === 'e') o.flee = 4; for (const b of c.bullets) b.on = false; const i0 = c.caps.indexOf(cap); if (i0 >= 0) c.caps.splice(i0, 1); cap.alive = false; cap.heavy = 0;
  for (const o of mounts) o.invuln = true; clearSubs(); for (const q of c.picks) if (q.on) c._collect(q); c.onKill?.(true); /* no loot and no old radio lines in the picture */ c.shake = c.jolt = 0; c.fade = 0; const F = c.focus = { t: 0, d: 1e9, f: p, cam: camera };

  // sim speed over the scene: near-stop on a hit, then time comes back
  const speed = track([0, .5], [.12, .5], [.3, .1], [.95, .2], [1.2, .9], [WIDE - .1, .95], [WIDE + .3, .8], [BREAK - .5, .3], [BREAK - .05, .12], [BREAK + .16, .75], [BREAK + .3, .22], [BREAK + .75, .4], [BREAK + 1.5, 1], [END, 1]);
  // shot 1: tight on the reactor, thrown back by it
  const far1 = track([0, 78], [.1, 74], [.45, 118], [FLANK, 138]);
  // shot 2: low along the flank from bow to stern, with the fire just ahead of the lens
  const run2 = track([FLANK, -.98], [FLANK + .5, -.72], [FLANK + 1.35, .02], [WIDE, .5]);
  // shot 3: the whole ship, slowly closer, then kicked away
  const far3 = track([WIDE, 1.62], [BREAK - .1, 1.36], [BREAK + .3, 1.52], [HOME, 1.86]);
  const fov3 = track([WIDE, 44], [BREAK - .15, 34], [BREAK + .12, 50], [BREAK + .9, 42], [HOME, 40]);
  const high1 = Math.max(.3, (by * .2) / 100);
  function place(k) { // where the camera wants to be, and what it looks at
    if (k === 1) { const d = far1(T) * u; dirW(side * .74, high1 + .12, -.66, _a).normalize().multiplyScalar(d).add(R); _b.copy(R).addScaledVector(Y, 4 * u); return [_a, _b, 46 + smooth(.1, 1.1, T) * 8, side * .05]; }
    if (k === 2) { const z = run2(T), wide = Math.max(bx, 40 * u); wp(side * (wide * 1.12 + 26 * u - 14 * u * smooth(FLANK, WIDE, T)), by * .16 + 12 * u + 34 * u * smooth(FLANK + .9, WIDE, T), z * bz, _a); wp(side * wide * .35, by * .22, (z + .55) * bz, _b); return [_a, _b, 66 - 8 * smooth(FLANK + 1, WIDE, T), side * -.13 * (1 - smooth(FLANK, WIDE, T))]; }
    if (k === 3) { const d = far3(T) * bz; const an = .92 + .16 * smooth(WIDE, HOME, T); wp(side * Math.sin(an) * d, d * .3 + 20 * u, cutZ - Math.cos(an) * d, _a); wp(0, by * .1, cutZ * .8, _b); return [_a, _b, fov3(T), side * -.035]; }
    // shot 4: in front of your ship with the wreck behind it, then round to your own view of the world
    const t = T - HOME, w = smooth(1.15, 2.95, t), an = (1 - w) * 2.9 * side, lead = smooth(2, 3.05, t), rr = 27 - 7.5 * w + Math.sin(w * Math.PI) * 7, y = 2.2 + 3 * w; _a.copy(h).multiplyScalar(-Math.cos(an)).addScaledVector(sd, Math.sin(an)).multiplyScalar(rr).add(p.pos); _a.y += y; _b.copy(p.pos).addScaledVector(h, 90 * lead); _b.y += .8 + 4.4 * lead; return [_a, _b, 46 + (c.killFov - 46) * smooth(1.2, 2.9, t), side * .06 * (1 - w)];
  }
  c.killFov = lite ? 66 : 68;
  function home() { // your ship is put on a clear course away from the wreck; this happens under a cut
    h.copy(stay).sub(C).setY(0); if (h.lengthSq() < 1) dirW(side, 0, 0, h); h.normalize(); sd.set(-h.z, 0, h.x); p.pos.copy(C).addScaledVector(h, bz * .8 + 110); p.pos.y = c.space ? C.y + bz * .1 : Math.max(C.y, c.world.topAt(p.pos.x, p.pos.z) + 130); p.pos.y = Math.min(p.pos.y, (c.world.top ?? 9e3) - 60); const L = Math.hypot(p.pos.x, p.pos.z), lim = c.world.limit - 500; if (L > lim) p.pos.multiplyScalar(1).setX(p.pos.x * lim / L).setZ(p.pos.z * lim / L); yaw = Math.atan2(-h.x, -h.z); c.world.lane?.(p.pos, h, 2200, 60); p.obj.visible = true;
  }
  function crack() { // the hull lets go
    broke = true; muffle(false); sfx('bigboom'); sfx('quake'); cine('thump', 1); sfx('sonic', .8); lens.impact(C, '#ff5a1c'); lens.wave(C, 1.5, 1.5); rig.hit(1.15); rig.pv.addScaledVector(_a.copy(rig.p).sub(C).normalize(), bz * .55); shared.heat.value = 1.25; c.onBossOver?.();
    fx.flash(C, bz * 2, '#fff0d8', .1); fx.flash(C, bz * 2.6, '#ff7a2a', .1); fx.shock(C, bz * 2.6, .9, '#4a2c18'); fx.ring(C, bz * 4.4, 2.1, '#ffcf98', true); fx.lp = 4e6; fx.lt = 1.6; fx.light.position.copy(C); for (let i = 0; i < 6; i++) { wp(rand(-1, 1) * bx * .8, rand(-.5, .5) * by * .5, cutZ + rand(-26, 26) * u, _c); fx.explode(_c, rand(1, 1.9) * u); } spray(C, sparks.n * .7, 420 * u);
    plate.visible = true; for (const q of pc) { const a = rand(0, 6.283), r = Math.random(); q.p.copy(wp(Math.cos(a) * bx * .7 * r, Math.sin(a) * by * .5 * r, cutZ + rand(-20, 20) * u, _c)); dirW(Math.cos(a), Math.sin(a) + .15, rand(-.7, .7), q.v).normalize().multiplyScalar(rand(18, 150) * u); q.s = rand(2, 13) * u * (Math.random() < .15 ? 1.8 : 1); }
    for (const k of H) { k.v = 170 * u; k.w = .26; }
  }
  function camera(k, dt) {
    dt = Math.min(dt, .05); if (!done) { T += dt; rate = speed(T); c.slow = { t: .2, k: rate }; }
    const s = T < FLANK ? 1 : T < WIDE ? 2 : T < HOME ? 3 : 4; if (s === 4 && shot !== 4) home(); const [a, b, f, r] = place(s); if (!c.space) a.y = Math.max(a.y, c.world.heightAt(a.x, a.z) + 12);
    if (s !== shot) { shot = s; rig.cut(a, b, f, r); if (s === 1) { lens.impact(R, '#ff7a2a'); lens.wave(R, .7, .9); rig.hit(1); } if (s === 2) { rig.hit(.5); } if (s === 4) { rig.pv.copy(h).multiplyScalar(170); rig.lv.copy(rig.pv); rig.hit(.35); } }
    if (s === 4) { rig.p.copy(a); rig.l.copy(b); rig.f = f; rig.r = r; } else rig.go(a, b, f, r, dt, s === 2 ? 3.2 : 2, s === 2 ? 3.4 : 2.6); const end = smooth(END - 1, END, T); rig.put(k, dt, (s === 1 ? 1.1 : s === 2 ? 1.6 : s === 3 ? 7 : .28) * (s === 4 ? 1 : u), (s === 4 ? .12 * (1 - end) : s === 3 ? 3 * u : .6 * u)); if (T >= END && !done) finish(false);
  }
  function finish(cut) {
    if (done) return; done = true; if (!broke) crack(); if (shot !== 4) home(); muffle(false); p.crash = 0; p.yaw = yaw; p.pitch = p.roll = 0; p.vel.copy(h).multiplyScalar(p.st.speed); p.obj.visible = true; c.camQ.setFromEuler(_e.set(0, yaw, 0)); c.look.x = c.look.y = 0; c.slow = { t: 0, k: 1 }; if (cut) { lens.clear(); c.fade = 1; } if (c.focus === F) c.focus = null; c.onKill?.(false); const then = c.killing.then; c.killing = null; c.hud.boss(null); for (const o of mounts) if (o.alive) { o.invuln = false; c.kill(o, false); } then?.();
  }
  // everything that moves, on the scene's own clock (dt already carries the slow motion)
  c.anims.push(dt => {
    if (cap.obj.parent && broke) c.scene.remove(cap.obj); if (done && (c.fade > 0) && !c.cine) c.fade = Math.max(0, c.fade - dt * 2.4); burn += dt; const real = dt / Math.max(.05, rate);
    if (!done) {
      p.crash = 2; p.flipT = p.rollT = 0; p.boosting = 0; if (shot !== 4) { p.pos.copy(stay); p.obj.visible = false; } else { const t = T - HOME; wob0 = second ? Math.exp(-(T - second) * 2) * Math.sin((T - second) * 9) * .42 : 0; p.pos.addScaledVector(h, 175 * dt); p.yaw = yaw; p.pitch = wob0 * .12; p.roll = side * -.55 * (1 - smooth(.1, 1.7, t)) + wob0; p.obj.position.copy(p.pos); p.obj.rotation.set(p.pitch, yaw, p.roll); animate(p.obj, dt, -p.roll * .8, wob0, 1, 0); setThrust(p.obj, 1.25); } p.vel.copy(h).multiplyScalar(shot === 4 ? 175 : 0);
      shared.crack.value = track([0, 0], [.2, 60], [WIDE, 260], [BREAK, 620])(T); shared.heat.value = broke ? Math.max(.75, shared.heat.value - real * .1) : smooth(WIDE + .2, BREAK, T) * 1.1;
      once('r', 0, () => { muffle(false); sfx('bigboom'); sfx('break'); cine('thump', .8); fx.flash(R, 120 * u, '#ffd8a8', .05); fx.explode(R, 1.05 * u); fx.ring(R, 120 * u, .35, '#ffcf9a'); spray(R, sparks.n * .45, 210 * u, Y); });
      if (shot === 2 && burn > next) { next = burn + .085; const z = (run2(T) + rand(.16, .62)) * bz, y = rand(-.05, .5) * by; wp(side * bx * rand(.15, .85) * clamp((z / bz + 1.25) * .8, .15, 1), y, z, _c); boom(_c, rand(.55, 1.25) * u, .75); rig.hit(.42); if (Math.random() < .5) spray(_c, 7, 170 * u, dirW(side, .5, 0)); }
      if (shot === 3 && !broke && burn > next) { next = burn + .16; wp(rand(-.8, .8) * bx, rand(0, .5) * by, rand(-.8, .8) * bz, _c); fx.explode(_c, rand(.4, .9) * u); }
      once('hush', BREAK - 1.05, () => { muffle(true); cine('spool', .5); });
      if (T > BREAK - 1.1 && !broke) for (let i = 0; i < (lite ? 2 : 5); i++) { _a.set(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize(); const r = bz * rand(.35, .8); fx.fire.emit(C.x + _a.x * r, C.y + _a.y * r, C.z + _a.z * r, -_a.x * r * 4, -_a.y * r * 4, -_a.z * r * 4, col(i % 2 ? '#ffb070' : '#fff0dc'), .9, 9 * u, 2 * u, .24); } // everything is drawn in
      if (T >= BREAK && !broke) crack(); if (T > HOME + .62 && !second) { second = T; const q = H[1].g.position; fx.explode(q, 3 * u); fx.explode(_c.copy(q).addScaledVector(Y, 20 * u), 2 * u); fx.shock(q, bz * 2.4, 1.1, '#6a452c'); fx.flash(q, bz * 1.4, '#ffb070', .12); lens.wave(q, .9, 1.1); lens.ca = .7; sfx('bigboom'); sfx('quake', .7); rig.hit(.75); }
    }
    const b = burst.material.uniforms; b.k.value += dt * 1.4; b.o.value = broke ? Math.max(0, b.o.value - real * (b.o.value > .35 ? 1.7 : .22)) : smooth(BREAK - .9, BREAK, T) * .3; if (broke && !ev.b) { ev.b = 1; b.o.value = 1.15; } burst.visible = b.o.value > .01;
    for (const k of H) { // two hulks: they part hard, then drag, nose and tail dropping away from the break
      if (broke) { k.v += (15 * u - k.v) * (1 - Math.exp(-1.5 * dt)); k.off += k.v * dt; k.w += (.05 - k.w) * (1 - Math.exp(-.9 * dt)); k.tilt += k.w * dt; k.sink += (c.space ? 2.4 : 9) * u * dt; } const j = broke ? 0 : smooth(BREAK - 1.4, BREAK, T) * u * 1.4, n = T * 11;
      _a.set(wob(n, k.s + 3) * j, wob(n, k.s + 5) * j - k.sink, cutZ + k.s * k.off).applyQuaternion(cap.obj.quaternion).add(cap.obj.position); k.g.position.copy(_a); k.g.quaternion.copy(cap.obj.quaternion).multiply(_q.setFromEuler(_e.set(k.s * k.tilt * -1, k.s * k.tilt * .22, k.tilt * .7 * side))); k.g.updateMatrixWorld(true); k.k.v.toShip.value.copy(k.n.matrixWorld).invert();
      if (broke && Math.random() < dt * (lite ? 9 : 22)) { _c.set(rand(-.6, .6) * bx, rand(-.3, .5) * by, k.s * rand(2, 40) * u).applyQuaternion(k.g.quaternion).add(k.g.position); fx.fire.emit(_c.x, _c.y, _c.z, rand(-6, 6), rand(2, 14), rand(-6, 6), col(Math.random() < .3 ? '#ffd08a' : '#ff5a18'), .8, 16 * u, 34 * u, rand(.8, 1.6), .4, 1); fx.smoke.emit(_c.x, _c.y, _c.z, rand(-5, 5), 9, rand(-5, 5), col('#241f1d'), .7, 22 * u, 74 * u, rand(2.4, 4), .3); if (Math.random() < .12) fx.explode(_c, rand(1, 2.2) * u); }
    }
    if (broke) { pc.forEach((q, i) => { q.v.multiplyScalar(Math.exp(-.22 * dt)); q.p.addScaledVector(q.v, dt); q.r.addScaledVector(q.w, dt); plate.setMatrixAt(i, _m.compose(q.p, _q.setFromEuler(_e.set(q.r.x, q.r.y, q.r.z)), _s.setScalar(q.s))); if (i % 9 === 0 && Math.random() < dt * 26) fx.trail(q.p, '#ff7a28', q.s * 2.4, .7); }); plate.instanceMatrix.needsUpdate = true; plate.material.emissiveIntensity = Math.max(.02, plate.material.emissiveIntensity - dt * .06); }
    sp.forEach((q, i) => { if (q.t <= 0) return sparks.hide(i); q.t -= dt; q.v.multiplyScalar(Math.exp(-.9 * dt)); q.p.addScaledVector(q.v, dt); const k = clamp(q.t / q.T, 0, 1); _c.copy(q.v); sparks.set(i, q.p, _c, (T < FLANK ? .34 : 1) * u * k, q.v.length() * .11 + 2, col(k > .6 ? '#ffd9a0' : '#ff8a3a')); }); sparks.flush();
    return false;
  });
}
