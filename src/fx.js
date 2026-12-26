// Pooled effects: lit smoke, fire, sparks, tracers, debris, shockwaves, beams. Nothing is allocated per frame.
import * as THREE from 'three';
import { glowTex, puffTex } from './models.js';

class Particles {
  constructor(scene, max, additive, lite) {
    this.max = max; this.i = 0; const F = n => new Float32Array(max * n);
    this.pos = F(3); this.vel = F(3); this.col = F(4); this.base = F(4); this.dim = F(3); this.sz = F(2); this.life = F(1); this.ttl = F(1).fill(1); this.drag = F(1); this.w = F(1); this.grav = F(1); this.hot = F(1); this.add = additive;
    const g = this.geo = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(a, k).setUsage(THREE.DynamicDrawUsage)); A('position', this.pos, 3); A('col', this.col, 4); A('dim', this.dim, 3); // dim: size, rotation, puff texture 0 or 1
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { map: { value: glowTex }, puff: { value: puffTex }, scale: { value: 600 } },
      vertexShader: `attribute vec4 col;attribute vec3 dim;uniform float scale;varying vec4 c;varying vec2 r;varying float pf;void main(){c=col;r=vec2(cos(dim.y),sin(dim.y));pf=dim.z;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float s=dim.x*scale/max(1.,-m.z);${lite ? 'float cap=scale*.42;c.a*=mix(1.,.55,smoothstep(cap,cap*3.,s));gl_PointSize=min(s,cap);' : 'gl_PointSize=min(s,620.);'}c.a*=smoothstep(2.,14.,-m.z);}`,
      fragmentShader: `uniform sampler2D map,puff;varying vec4 c;varying vec2 r;varying float pf;void main(){if(c.a<.004)discard;vec2 q=gl_PointCoord-.5;vec2 p=vec2(q.x*r.x-q.y*r.y,q.x*r.y+q.y*r.x)+.5;vec4 t=texture2D(puff,p);${additive ? 'float a=mix(texture2D(map,gl_PointCoord).a,t.a*t.r*1.3,pf);gl_FragColor=vec4(c.rgb*(1.+pf*1.4),c.a*a);' : 'float a=t.a*c.a;if(a<.01)discard;vec3 k=c.rgb*(.42+1.1*t.r)*(1.18-.62*gl_PointCoord.y);gl_FragColor=vec4(k,a);'}}`,
    });
    this.mesh = new THREE.Points(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 3 : 2; scene.add(this.mesh);
  }
  emit(x, y, z, vx, vy, vz, c, a, s0, s1, ttl, drag = 0, puff = 0, grav = 0) { // s0 is the size at birth, s1 at the end
    const i = this.i; this.i = (i + 1) % this.max; const j = i * 3, k = i * 4; this.pos[j] = x; this.pos[j + 1] = y; this.pos[j + 2] = z; this.vel[j] = vx; this.vel[j + 1] = vy; this.vel[j + 2] = vz; this.base[k] = c.r; this.base[k + 1] = c.g; this.base[k + 2] = c.b; this.base[k + 3] = a;
    this.sz[i * 2] = s0; this.sz[i * 2 + 1] = s1; this.life[i] = this.ttl[i] = ttl; this.drag[i] = drag; this.dim[j + 1] = Math.random() * 6.283; this.dim[j + 2] = puff; this.w[i] = (Math.random() - .5) * .9; this.grav[i] = grav; this.hot[i] = 0;
  }
  // E is the air they move in: blasts that shove them, wind, ships that drag them along, and the ground
  update(dt, E) {
    const B = E.B, W = E.wind, M = E.movers, T = E.time, soft = !this.add, G = E.groundAt, vac = E.g === 0 ? .25 : 1, P = this.pos, U = this.vel;
    for (let i = 0; i < this.max; i++) {
      const j = i * 3, q = i * 4; if (this.life[i] <= 0) { this.col[q + 3] = 0; this.dim[j] = 0; continue; }
      const age = this.ttl[i] - this.life[i]; let h = this.hot[i];
      for (let n = 0; n < B.length; n++) { const b = B[n]; if (age < b.t) continue; const x = P[j] - b.x, y = P[j + 1] - b.y, z = P[j + 2] - b.z, D = x * x + y * y + z * z; if (D > b.r * b.r) continue; const l = Math.sqrt(D) || 1, f = 1 - l / b.r, a = b.v * f * dt / (.24 * l); U[j] += x * a; U[j + 1] += y * a; U[j + 2] += z * a; if (soft && f * b.h > h) h = f * b.h; }
      if (soft) {
        if (age > .45) for (let n = 0; n < M.length; n++) { const m = M[n], x = P[j] - m.pos.x, y = P[j + 1] - m.pos.y, z = P[j + 2] - m.pos.z, R = 13 + this.dim[j] * .3, D = x * x + y * y + z * z; if (D > R * R) continue; const f = (1 - Math.sqrt(D) / R) * dt * 5, F = m.fwd; U[j] += (m.vel.x * .4 - U[j] + (F.y * z - F.z * y) * 4) * f; U[j + 1] += (m.vel.y * .4 - U[j + 1] + (F.z * x - F.x * z) * 4) * f; U[j + 2] += (m.vel.z * .4 - U[j + 2] + (F.x * y - F.y * x) * 4) * f; }
        const s = Math.min(26, this.dim[j] * .55 + 3) * vac * dt, w = this.w[i] * 9; U[j] += (Math.sin(P[j + 1] * .061 + T * 1.3 + w) + Math.cos(P[j + 2] * .043 - T)) * s; U[j + 2] += (Math.sin(P[j + 1] * .053 - T * 1.1 - w) + Math.cos(P[j] * .047 + T)) * s; U[j + 1] += Math.sin(P[j] * .05 + P[j + 2] * .04 + T * 1.7 + w) * s * .7; const g = Math.min(1, age) * .6 * dt; P[j] += W.x * g; P[j + 1] += W.y * g; P[j + 2] += W.z * g;
      }
      if (this.grav[i]) { U[j + 1] -= this.grav[i] * dt; if (G && U[j + 1] < 0) { const g = G(P[j], P[j + 2]); if (P[j + 1] < g + .4) { P[j + 1] = g + .4; U[j + 1] *= -.42; U[j] *= .6; U[j + 2] *= .6; } } }
      this.life[i] -= dt; const t = Math.max(0, this.life[i] / this.ttl[i]), d = Math.exp(-this.drag[i] * dt); for (let k = 0; k < 3; k++) { U[j + k] *= d; P[j + k] += U[j + k] * dt; this.col[q + k] = this.base[q + k]; } if (h > .01) { this.col[q] += h * 1.15; this.col[q + 1] += h * .42; this.col[q + 2] += h * .1; this.hot[i] = h * Math.exp(-3.4 * dt); }
      this.col[q + 3] = this.base[q + 3] * Math.min(1, t * 1.6) * Math.min(1, (1 - t) * 12 + .25); this.dim[j] = this.sz[i * 2 + 1] + (this.sz[i * 2] - this.sz[i * 2 + 1]) * t * t; this.dim[j + 1] += this.w[i] * dt;
    }
    for (const k of ['position', 'col', 'dim']) this.geo.attributes[k].needsUpdate = true;
  }
}

// Bullets: streaks that always face the camera, with a white-hot core.
export class Tracers {
  constructor(scene, n) {
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const A = (k, m) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * m), m).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.p = A('ip', 3); this.d = A('id', 3); this.s = A('is', 2); this.c = A('ic', 3); this.n = n;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 ip,id,ic;attribute vec2 is;varying vec2 u;varying vec3 c;varying float rd;void main(){u=position.xy;c=ic;rd=is.x/max(is.y,.01);vec3 h=ip+id*(is.x);vec3 e=cameraPosition-ip;float D=length(e);vec3 s=cross(id,e/D);float sl=length(s);s/=max(sl,.001);float w=is.x*(1.+D*.0016);float L=is.y*max(sl,.12)+w*2.;vec3 p=h-id*(1.-position.y)*L/max(sl,.12)+s*position.x*w;gl_Position=projectionMatrix*viewMatrix*vec4(p,is.x>0.?1.:0.);}',
      fragmentShader: 'varying vec2 u;varying vec3 c;varying float rd;void main(){float x=abs(u.x),tail=smoothstep(0.,.85,u.y)*smoothstep(1.,.9,u.y);float g=exp(-x*x*5.)*(1.-x);float core=smoothstep(.34,.06,x)*smoothstep(.35,.8,u.y);vec3 k=c*g*2.6+vec3(1.,.96,.86)*core*3.2;gl_FragColor=vec4(k*tail,1.);}' })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 4; scene.add(this.mesh);
  }
  set(i, p, v, w, len, c) { const L = Math.hypot(v.x, v.y, v.z) || 1; this.p.setXYZ(i, p.x, p.y, p.z); this.d.setXYZ(i, v.x / L, v.y / L, v.z / L); this.s.setXY(i, w, len); this.c.setXYZ(i, c.r, c.g, c.b); }
  hide(i) { this.s.setX(i, 0); }
  flush() { this.p.needsUpdate = this.d.needsUpdate = this.s.needsUpdate = this.c.needsUpdate = true; }
}

const C = {}; export const col = h => C[h] ||= new THREE.Color(h);
const R = () => Math.random() * 2 - 1, _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler();

// torn metal that comes off glowing and cools as it falls
const hotMetal = () => { const m = new THREE.MeshStandardMaterial({ color: '#fff', roughness: .62, metalness: .5, flatShading: true }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=max(vec3(0.),vColor.rgb-vec3(.24))*1.5;'); }; m.customProgramCacheKey = () => 'hotmetal'; return m; }, _hot = new THREE.Color();
export class FX {
  constructor(scene, lite, groundAt) {
    this.scene = scene; this.groundAt = groundAt; this.k = lite ? .55 : 1; this.lite = lite; this.fire = new Particles(scene, lite ? 1100 : 2600, true, lite); this.smoke = new Particles(scene, lite ? 520 : 1500, false, lite); this.dust = '#8a7a68'; this.B = []; this.wind = new THREE.Vector3(); this.movers = []; this.time = 0;
    this.debris = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), hotMetal(), this.nd = lite ? 110 : 260); for (let i = 0; i < this.nd; i++) this.debris.setColorAt(i, col('#3a3634')); this.debris.frustumCulled = false; scene.add(this.debris); this.d = Array.from({ length: this.nd }, () => ({ q: 1, u: 1, h: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Vector3(), w: new THREE.Vector3(), s: 0, t: 0 })); this.di = 0;
    this.rings = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: new THREE.Color() }, o: { value: 0 } }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform vec3 c;uniform float o;void main(){float r=length(p),a=atan(p.y,p.x);float e=smoothstep(.72,.975,r)*smoothstep(1.,.975,r);e=e*e*(.75+.25*sin(a*23.+sin(a*7.)*3.));gl_FragColor=vec4(c*(e*1.5+.05*smoothstep(1.,.2,r))*o,1.);}' })); m.visible = false; scene.add(m); return { m, t: 0, ttl: 1, r: 1 }; });
    const sg = new THREE.SphereGeometry(1, 28, 18); this.domes = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: lite ? THREE.FrontSide : THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { o: { value: 1 }, c: { value: new THREE.Color('#ffc890') } }, vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: 'varying vec3 n,v;uniform float o;uniform vec3 c;void main(){float f=pow(1.-abs(dot(n,v)),3.);gl_FragColor=vec4(c*f*o,1.);}' })); m.visible = false; scene.add(m); return { m, t: 0, ttl: 1, r: 1 }; });
    this.beams = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1600, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.visible = false; scene.add(m); return { m, t: 0 }; });
    this.light = new THREE.PointLight('#ffb070', 0, 900, 1.6); this.light.visible = !lite; scene.add(this.light); this.lt = 0;
  }
  // straight energy beam between two points
  ray(a, b, w, c, ttl, o = 1) { // o under 1 is a sighting line: thin, see-through, no bright core
    this.rays ||= Array.from({ length: 20 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8, 1, true).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), k = new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 3, 3), transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); k.scale.set(.4, .4, 1); m.add(k); m.visible = false; m.frustumCulled = k.frustumCulled = false; this.scene.add(m); return { m, t: 0 }; }); const r = this.rays.reduce((p, q) => q.t < p.t ? q : p), L = a.distanceTo(b); r.t = r.ttl = ttl; r.w = w; r.m.position.copy(a).add(b).multiplyScalar(.5); r.m.lookAt(b); r.m.scale.set(w, w, L); r.m.material.color.set(c).multiplyScalar(o < 1 ? 1 : 1.8); r.m.material.opacity = o; r.m.children[0].visible = o === 1; r.m.visible = true; }
  // jagged bolt between two points
  bolt(a, b, w, c, ttl = .18) { const n = Math.max(3, Math.min(6, a.distanceTo(b) / 90 | 0)), p = a.clone(), q = new THREE.Vector3(), j = a.distanceTo(b) * .07; for (let i = 1; i <= n; i++) { q.lerpVectors(a, b, i / n); if (i < n) q.x += R() * j, q.y += R() * j * .5, q.z += R() * j; this.ray(p, q, w, c, ttl); p.copy(q); } }
  setScale(px) { this.fire.mat.uniforms.scale.value = this.smoke.mat.uniforms.scale.value = px; }
  sparks(p, n, c = '#ffb14a', sp = 40, size = 1.6) { for (let i = 0; i < n * this.k; i++) this.fire.emit(p.x, p.y, p.z, R() * sp, R() * sp, R() * sp, col(c), 1, size, .2, .25 + Math.random() * .35, 2); if (size > 1.7 && this.g !== 0) for (let i = 0; i < n * this.k * .4; i++) this.fire.emit(p.x, p.y, p.z, R() * sp * .8, Math.abs(R()) * sp * .7 + 8, R() * sp * .8, col(c), 1, size * .8, .3, .7 + Math.random() * .9, .35, 0, 62); }
  flash(p, size, c = '#fff0c8', ttl = .12) { this.fire.emit(p.x, p.y, p.z, 0, 0, 0, col(c), 1, size, size * .5, ttl); }
  puff(p, size, c = '#55504c', ttl = 1.2, a = .45) { this.smoke.emit(p.x + R(), p.y + R(), p.z + R(), R() * 3, 3 + R() * 2, R() * 3, col(c), a, size, size * 2.6, ttl); }
  trail(p, c, size, ttl = .35) { this.fire.emit(p.x, p.y, p.z, 0, 0, 0, col(c), .8, size, .1, ttl); }
  ring(p, r, ttl = .55, c = '#ffd9a0', flat) { const q = this.rings.reduce((a, b) => b.t < a.t ? b : a); q.t = q.ttl = ttl; q.r = r; q.m.position.copy(p); q.m.rotation.set(-Math.PI / 2 + (flat ? 0 : R() * .5), flat ? 0 : R() * .5, 0); q.m.material.uniforms.c.value.set(c); q.m.visible = true; }
  shock(p, r, ttl = .7, c = '#ffc890') { const q = this.domes.reduce((a, b) => b.t < a.t ? b : a); q.t = q.ttl = ttl; q.r = r; q.m.position.copy(p); q.m.material.uniforms.c.value.set(c); q.m.visible = true; }
  // a shove through everything already in the air, and light on the smoke around it
  push(p, r, v, h = 1) { if (this.B.length > 7) this.B.shift(); this.B.push({ x: p.x, y: p.y, z: p.z, r, v, h, t: 0 }); }
  explode(p, s = 1) {
    this.push(p, 95 * s, 105 * Math.min(3, s), Math.min(1, .45 + s * .25));
    const k = this.lite ? this.k / (1 + (this.busy || 0) * .3) : this.k, n = Math.min(2.2, .7 + s * .4); this.busy = Math.min(5, (this.busy || 0) + Math.min(2, s)); /* phones: many at once share the smoke between them */ this.flash(p, 60 * s, '#ffffff', .09); this.flash(p, 105 * s, '#ff9a48', .3); this.lt = Math.max(this.lt, .5); this.light.position.copy(p); this.light.position.y += 6 * s; this.lp = 60000 * Math.min(4, s);
    for (let i = 0; i < 16 * k * n; i++) { const a = R(), b = R(), d = R(), v = 30 * s * (.4 + Math.random()); this.fire.emit(p.x + a * 4 * s, p.y + b * 4 * s, p.z + d * 4 * s, a * v, b * v + 7 * s, d * v, col(i % 4 === 0 ? '#fff0c0' : i % 2 ? '#ff8a30' : '#ff5a18'), .9, (9 + Math.random() * 9) * s, (24 + Math.random() * 14) * s, .3 + Math.random() * .5 + s * .07, 2.4, 1); }
    for (let i = 0; i < 15 * k * n; i++) { const a = R(), b = R(), d = R(), v = 17 * s; this.smoke.emit(p.x + a * 6 * s, p.y + b * 6 * s, p.z + d * 6 * s, a * v, b * v * .7 + 9 + s * 2, d * v, col(i % 3 ? '#2b2624' : '#574a42'), .8, (10 + Math.random() * 8) * s, (34 + Math.random() * 22) * s, 1.5 + Math.random() * 1.6 + s * .3, 1.2); }
    this.sparks(p, 18 * n, '#ffd98a', 120 * Math.min(2.4, s), 2); this.ring(p, 62 * s); if (s > 1.3) this.shock(p, 95 * s, .45 + s * .04, '#5c452e');
    const g = this.groundAt ? this.groundAt(p.x, p.z) : -1e9; if (s > .5 && p.y - g < 16 + 14 * s) this.scorch?.(p.x, p.z, 11 + 15 * Math.min(4, s)); if (s > .8 && p.y - g < 60 * s) for (let i = 0; i < 12 * k * n; i++) { const a = i / (12 * k * n) * 6.283 + R() * .2, v = 52 * s; this.smoke.emit(p.x + Math.cos(a) * 8 * s, g + 5, p.z + Math.sin(a) * 8 * s, Math.cos(a) * v, 5, Math.sin(a) * v, col(this.dust), .5, 12 * s, 40 * s, 1.5 + Math.random(), 1.9); }
    for (let i = 0; i < 11 * k * n; i++) { const d = this.d[this.di = (this.di + 1) % this.d.length]; d.p.copy(p); d.v.set(R() * 70 * s, 22 + Math.random() * 62 * s, R() * 70 * s).clampLength(0, 190); d.w.set(R() * 9, R() * 9, R() * 9); d.s = (.5 + Math.random() * 1.7) * Math.min(2.4, s); d.t = 2.4 + Math.random() * 1.4; d.hot = Math.random() < .5; d.h = Math.random() < .4 ? .35 + Math.random() * .4 : .15; d.q = .4 + Math.random() * .9; d.u = .2 + Math.random() * .45; }
  }
  // Heavy ordnance: a blinding core, a ground wave, and a column that stands for a while.
  blast(p, s = 3) {
    this.explode(p, s); this.flash(p, 420 * s, '#fff2d8', .16); this.shock(p, 230 * s, .9, '#ffe0b0'); this.ring(p, 260 * s, 1, '#ffd9a0', true); this.lp = 400000; this.lt = .9; const n = 22 * this.k;
    for (let i = 0; i < n; i++) { const h = i / n; this.smoke.emit(p.x + R() * 9 * s, p.y + h * 20 * s, p.z + R() * 9 * s, R() * 5 * s, (12 + h * 46) * s, R() * 5 * s, col(i % 3 ? '#352c28' : '#6a5648'), .85, 15 * s, (30 + h * 34) * s, 3.4 + Math.random() * 2.4, .85); if (h > .5) this.fire.emit(p.x, p.y + h * 16 * s, p.z, R() * 13 * s, 32 * s, R() * 13 * s, col('#ff6a20'), .8, 14 * s, 38 * s, .9 + Math.random() * .6, 1, 1); }
  }
  beam(p, s = 1) { const b = this.beams.reduce((a, c) => c.t < a.t ? c : a); b.t = .4; b.s = s; b.m.position.set(p.x, p.y + 800, p.z); b.m.visible = true; }
  update(dt) {
    this.busy = Math.max(0, (this.busy || 0) - dt * 2.2); this.time += dt; this.fire.update(dt, this); this.smoke.update(dt, this); for (let i = this.B.length - 1; i >= 0; i--) if ((this.B[i].t += dt) > .24) this.B.splice(i, 1); this.lt = Math.max(0, this.lt - dt); this.light.intensity = this.lt * (this.lp || 0);
    this.d.forEach((d, i) => { if (d.t > 0) { d.t -= dt; d.v.y -= (this.g ?? 55) * dt; d.p.addScaledVector(d.v, dt); d.r.addScaledVector(d.w, dt); d.h = Math.max(0, d.h - dt * .5); this.debris.setColorAt(i, _hot.setRGB(.21 + d.h * d.h * 1.3, .2 + d.h * d.h * .42, .19 + d.h * d.h * .07)); for (const b of this.B) { const x = d.p.x - b.x, y = d.p.y - b.y, z = d.p.z - b.z, l = Math.hypot(x, y, z) || 1; if (l < b.r && 4 - d.t > b.t + .1) { const a = b.v * (1 - l / b.r) * dt * 2 / l; d.v.x += x * a; d.v.y += y * a; d.v.z += z * a; } } const g = this.groundAt ? this.groundAt(d.p.x, d.p.z) : -1e9; if (d.p.y < g + d.s) { d.p.y = g + d.s; d.v.set(d.v.x * .5, Math.abs(d.v.y) * .35, d.v.z * .5); d.w.multiplyScalar(.6); } if (d.hot && d.t > .8) { if (Math.random() < .5) this.trail(d.p, '#ff7a28', d.s * 2.6, .35); if (Math.random() < .22) this.smoke.emit(d.p.x, d.p.y, d.p.z, 0, 3, 0, col('#3a3230'), .5, d.s * 2, d.s * 6, 1.1); } _s.set(d.s * d.q, d.s * d.u, d.s).multiplyScalar(Math.min(1, d.t * 2)); } else _s.setScalar(0); this.debris.setMatrixAt(i, _m.compose(d.p, _q.setFromEuler(_e.set(d.r.x, d.r.y, d.r.z)), _s)); }); this.debris.instanceMatrix.needsUpdate = this.debris.instanceColor.needsUpdate = true;
    for (const r of this.rings) if (r.t > 0) { r.t -= dt; const k = 1 - Math.max(0, r.t) / r.ttl; r.m.scale.setScalar(r.r * (1 - (1 - k) ** 3) + .1); r.m.material.uniforms.o.value = (1 - k) ** 1.4; if (r.t <= 0) r.m.visible = false; }
    for (const r of this.domes) if (r.t > 0) { r.t -= dt; const k = 1 - Math.max(0, r.t) / r.ttl; r.m.scale.setScalar(r.r * (1 - (1 - k) ** 2.4) + .1); r.m.material.uniforms.o.value = (1 - k) ** 1.5 * 1.5; if (r.t <= 0) r.m.visible = false; }
    if (this.rays) for (const r of this.rays) if (r.t > 0) { r.t -= dt; if (r.t <= 0) r.m.visible = false; else { const w = r.w * Math.min(1, .4 + r.t / r.ttl); r.m.scale.x = r.m.scale.y = w; } }
    for (const b of this.beams) if (b.t > 0) { b.t -= dt; const w = Math.max(.01, b.t / .4) * 7 * b.s; b.m.scale.set(w, 1, w); b.m.material.opacity = b.t / .4; if (b.t <= 0) b.m.visible = false; }
  }
}
