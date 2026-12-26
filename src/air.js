// Air with body: clouds that are real volumes, marched ray by ray, and shafts of light from the sun.
// Clouds are drawn after everything solid and before flames, shots and sparks, so a ship can be half inside one.
import * as THREE from 'three';
import { save } from './save.js';
export const touch = new URLSearchParams(location.search).has('touch') || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches);
// 0 low, 1 medium, 2 high
export const gfx = () => save.settings.gfx ?? (touch ? 0 : 2);
const V = THREE.Vector3, FS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';

// Billowing noise that repeats in every direction. Red is the shape, green the fine detail. Made once, when the first cloud is needed.
let noise = null;
function noise3D() {
  if (noise) return noise; const N = 48, D = new Uint8Array(N * N * N * 2), oct = [4, 8, 16].map((n, o) => { const P = new Float32Array(n * n * n * 3); let s = 71 + o * 997; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < P.length; i++) P[i] = r(); return { n, P }; });
  const w = ({ n, P }, x, y, z) => { x *= n; y *= n; z *= n; const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let m = 9; for (let c = Z - 1; c <= Z + 1; c++) for (let b = Y - 1; b <= Y + 1; b++) for (let a = X - 1; a <= X + 1; a++) { const i = (((c + n) % n * n + (b + n) % n) * n + (a + n) % n) * 3, dx = a + P[i] - x, dy = b + P[i + 1] - y, dz = c + P[i + 2] - z, d = dx * dx + dy * dy + dz * dz; if (d < m) m = d; } return 1 - Math.min(1, Math.sqrt(m)); };
  for (let k = 0, i = 0; k < N; k++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++, i += 2) { const x = l / N, y = j / N, z = k / N, a = w(oct[0], x, y, z), b = w(oct[1], x, y, z), c = w(oct[2], x, y, z); D[i] = 255 * (a * .62 + b * .27 + c * .11); D[i + 1] = 255 * (b * .55 + c * .45); }
  const t = noise = new THREE.Data3DTexture(D, N, N, N); t.format = THREE.RGFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
const ball = new THREE.IcosahedronGeometry(1.06, 3);

export class Clouds {
  // banks: { p, rx, ry } in metres. look: { sun: direction, light, base, fog: colours, haze: fog density, mist: { y, h, k, lamp } }
  // mist is ground fog: y is where it lies, h how fast it thins going up, k how thick, lamp the light whose shadows cut shafts into it
  constructor(scene, banks, look) {
    const q0 = gfx(), hi = q0 > 1; this.scale = hi ? .5 : q0 ? .34 : .25; if (!q0) banks = []; this.banks = banks; this.look = look; this.in = new THREE.Scene(); this.t = 0; this.size = new THREE.Vector2();
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.in.matrixWorldAutoUpdate = true;
    const u = this.u = { depth: { value: null }, nz: { value: noise3D() }, sun: { value: look.sun }, light: { value: look.light }, base: { value: look.base }, fog: { value: look.fog }, haze: { value: look.haze || 0 }, cam: { value: new THREE.Vector4() }, fwd: { value: new V() }, px: { value: new THREE.Vector2() }, t: { value: 0 } };
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...u, c: { value: new V() }, r: { value: new V() }, seed: { value: 0 } }, side: THREE.BackSide, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      defines: { N: hi ? 26 : 13, LN: hi ? 4 : 2 }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
      fragmentShader: `precision highp float;precision highp sampler3D;varying vec3 w;uniform sampler2D depth;uniform sampler3D nz;uniform vec3 sun,light,base,fog,fwd,c,r;uniform vec4 cam;uniform vec2 px;uniform float t,seed,haze;
      float den(vec3 q,vec3 p,float fine){float l=length(q);if(l>1.)return 0.;float b=smoothstep(1.,.1,l)*smoothstep(-.95,-.25,q.y);vec3 s=p*.0019+seed+vec3(t*.0035,0.,t*.002);float n=texture(nz,s).r*.72+texture(nz,s*2.3+.37).r*.28;float d=(n-.56)*2.3+b*1.55-.5;if(d<=0.)return 0.;if(fine>.5)d-=(1.-texture(nz,s*5.1+vec3(0.,-t*.004,0.)).g)*.42*(1.-clamp(d*.9,0.,1.));return clamp(d*1.7,0.,1.);}
      float hg(float m,float g){return (1.-g*g)/pow(1.+g*g-2.*g*m,1.5);}
      void main(){vec3 o=cameraPosition,rd=normalize(w-o),lo=(o-c)/r,ld=rd/r;float A=dot(ld,ld),B=dot(lo,ld),C=dot(lo,lo)-1.,D=B*B-A*C;if(D<=0.)discard;D=sqrt(D);float a=max(0.,(-B-D)/A),b=(-B+D)/A;
        float z=texture2D(depth,gl_FragCoord.xy*px).x,far=cam.x*cam.y/(cam.y-z*(cam.y-cam.x))/max(.05,dot(rd,fwd));if(z<.999999)b=min(b,far);if(b<=a)discard;
        float st=(b-a)/float(N),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));float T=1.,m=dot(rd,sun),ph=min(1.5,mix(hg(m,.55),hg(m,-.2),.62)),far0=0.,wt=0.;vec3 L=vec3(0.);float ls=r.y*.3;
        for(int i=0;i<N;i++){float d=a+(float(i)+j)*st;vec3 p=o+rd*d-c;float k=den(p/r,p,1.);if(k<.003)continue;float s=0.;for(int e=1;e<=LN;e++){vec3 q=p+sun*ls*(float(e)-.5);s+=den(q/r,q,0.);}
          float dl=s*ls*.021,lit=exp(-dl)*.78+exp(-dl*.22)*.22,pw=1.-exp(-k*3.2);float hgt=clamp(p.y/r.y*.5+.5,0.,1.);vec3 col=light*lit*mix(1.,pw,.6)*ph*.8+base*(.2+.5*hgt);
          float tr=exp(-k*st*.016);L+=T*(1.-tr)*col;far0+=T*(1.-tr)*d;wt+=T*(1.-tr);T*=tr;if(T<.015){T=0.;break;}}
        float al=1.-T;if(al<.004)discard;float q=haze*far0/max(wt,.001),f=1.-exp(-q*q);L=mix(L,fog*(1.+.5*pow(max(0.,m),6.))*al,f);gl_FragColor=vec4(L,al);}` });
    this.mesh = banks.map((b, i) => { const m = this.mat.clone(); for (const k in u) m.uniforms[k] = u[k]; m.uniforms.seed.value = (i * .3719) % 1 * 7; const o = new THREE.Mesh(ball, m); o.frustumCulled = true; this.in.add(o); return o; }); this.place();
    const F = look.mist; if (F) {
      const m = this.mm = new THREE.ShaderMaterial({ uniforms: { ...u, y: { value: F.y }, h: { value: F.h }, k: { value: F.k }, off: { value: F.off || new V() }, ip: { value: new THREE.Matrix4() }, cw: { value: new THREE.Matrix4() }, sm: { value: new THREE.Matrix4() }, map: { value: null } }, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
        defines: { N: hi ? 26 : q0 ? 13 : 8 }, vertexShader: 'varying vec3 w;uniform mat4 ip,cw;void main(){vec4 q=ip*vec4(position.xy,1.,1.);w=mat3(cw)*(q.xyz/q.w);gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader: `precision highp float;precision highp sampler3D;precision highp sampler2DShadow;varying vec3 w;uniform sampler2D depth;uniform sampler3D nz;uniform vec3 sun,light,base,fog,fwd,off;uniform vec4 cam;uniform vec2 px;uniform float t,y,h,k;
        #ifdef LAMP
        uniform sampler2DShadow map;uniform mat4 sm;float lamp(vec3 p){vec4 q=sm*vec4(p,1.);vec3 c=q.xyz/q.w;if(any(lessThan(c,vec3(.01)))||any(greaterThan(c,vec3(.99))))return 1.;return texture(map,vec3(c.xy,c.z-.002));}
        #else
        float lamp(vec3 p){return 1.;}
        #endif
        void main(){vec3 o=cameraPosition,rd=normalize(w);float z=texture2D(depth,gl_FragCoord.xy*px).x,b=3600.,a=0.,far=cam.x*cam.y/(cam.y-z*(cam.y-cam.x))/max(.05,dot(rd,fwd));if(z<.999999)b=min(b,far);
          float top=y+h*3.6;if(o.y>top){if(rd.y>=-.0005)discard;a=(top-o.y)/rd.y;}else if(rd.y>.0005)b=min(b,(top-o.y)/rd.y);if(b<=a)discard;
          float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.,m=max(0.,dot(rd,sun)),ph=.22+.5*pow(m,3.)+1.1*pow(m,14.),L0=b-a,last=0.;vec3 L=vec3(0.);
          for(int i=0;i<N;i++){float f=(float(i)+1.)/float(N);f*=mix(1.,f,.6);float st=(f-last)*L0;float d=a+(last+(f-last)*j)*L0;last=f;vec3 p=o+rd*d;float hh=max(0.,p.y-y)/h;vec3 q=(p+off)*.0016+vec3(t*.004,0.,t*.0025);float n=texture(nz,q*vec3(1.,2.2,1.)).r*.75+texture(nz,q*3.7).g*.25;float e=k*exp(-hh*hh*1.2)*smoothstep(.36,.78,n)*smoothstep(0.,60.,d);if(e<1e-6)continue;
            float tr=exp(-e*st);vec3 c=base*.62+light*ph*lamp(p);c=mix(c,fog*(1.+.4*m),smoothstep(1200.,3600.,d)*.7);L+=T*(1.-tr)*c;T*=tr;}
          float al=(1.-T);float cap=.8/max(.8,al);gl_FragColor=vec4(L,al)*cap;}` });
      const o = this.fogQ = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); o.frustumCulled = false; o.renderOrder = -1; this.in.add(o);
    }
    // the finished clouds, laid over the solid picture. Asking for this quad is what makes the clouds be drawn at that moment.
    const q = this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { m: { value: this.rt.texture }, px: { value: new THREE.Vector2() }, on: { value: 1 } }, vertexShader: FS, fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform vec2 px;uniform float on;void main(){vec4 c=texture2D(m,v)*2.+texture2D(m,v+px*vec2(1.,.4))+texture2D(m,v+px*vec2(-.4,1.))+texture2D(m,v-px*vec2(1.,.4))+texture2D(m,v-px*vec2(-.4,1.));gl_FragColor=c/6.*on;}', transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }));
    q.frustumCulled = false; q.renderOrder = -20; q.userData.noHit = true; q.raycast = () => {}; q.onBeforeRender = (r, s, cam) => this.#draw(r, cam); this.scene = scene; scene.add(q); scene.userData.clouds = this;
  }
  place() { this.mesh.forEach((o, i) => { const b = this.banks[i]; o.position.copy(b.p); o.scale.set(b.rx, b.ry, b.rx); o.material.uniforms.c.value.copy(b.p); o.material.uniforms.r.value.set(b.rx, b.ry, b.rx); o.visible = b.on !== false; }); }
  #draw(r, cam) {
    const main = r.getRenderTarget(), on = this.quad.material.uniforms.on; if (!main?.depthTexture || !cam.isPerspectiveCamera) { on.value = 0; return; } on.value = 1;
    const w = Math.max(2, main.width * this.scale | 0), h = Math.max(2, main.height * this.scale | 0); if (this.rt.width !== w || this.rt.height !== h) this.rt.setSize(w, h);
    if (main.samples) { const P = r.properties.get(main), g = r.getContext(); r.state.bindFramebuffer(g.READ_FRAMEBUFFER, P.__webglMultisampledFramebuffer); r.state.bindFramebuffer(g.DRAW_FRAMEBUFFER, P.__webglFramebuffer); g.blitFramebuffer(0, 0, main.width, main.height, 0, 0, main.width, main.height, g.DEPTH_BUFFER_BIT, g.NEAREST); }
    const u = this.u; u.depth.value = main.depthTexture; u.cam.value.set(cam.near, cam.far, 0, 0); cam.getWorldDirection(u.fwd.value); u.px.value.set(1 / w, 1 / h); u.t.value = this.t; this.quad.material.uniforms.px.value.set(.8 / w, .8 / h);
    if (this.mm) { const v = this.mm.uniforms, F = this.look.mist, s = F.lamp?.castShadow && F.lamp.shadow, d = s?.map?.depthTexture; v.ip.value.copy(cam.projectionMatrixInverse); v.cw.value.copy(cam.matrixWorld); v.k.value = F.k; const on2 = !!d && d.compareFunction !== null; if (!!this.mm.defines.LAMP !== on2) { if (on2) this.mm.defines.LAMP = 1; else delete this.mm.defines.LAMP; this.mm.needsUpdate = true; } if (on2) { v.map.value = d; v.sm.value.copy(s.matrix); } }
    const ac = r.autoClear, c = r.getClearColor(new THREE.Color()), a = r.getClearAlpha(), sh = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false; r.autoClear = false; r.setRenderTarget(this.rt); r.setClearColor(0, 0); r.clear(true, false, false); r.render(this.in, cam); r.setClearColor(c, a); r.autoClear = ac; r.shadowMap.autoUpdate = sh; r.setRenderTarget(main);
  }
  update(dt) { this.t += dt; }
  dispose() { this.scene.remove(this.quad); if (this.scene.userData.clouds === this) this.scene.userData.clouds = null; this.rt.dispose(); for (const o of this.mesh) o.material.dispose(); this.mm?.dispose(); this.fogQ?.geometry.dispose(); this.quad.geometry.dispose(); this.quad.material.dispose(); }
}

// Shafts of light. The sky around the sun is smeared away from it, and anything solid in the way cuts a dark lane into it.
const _s = new V(), _d = new V();
export class Rays {
  constructor() {
    const M = (u, f, x) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false, ...x }), t = () => ({ value: null }), o = { type: THREE.HalfFloatType, depthBuffer: false };
    this.a = new THREE.WebGLRenderTarget(4, 4, o); this.b = new THREE.WebGLRenderTarget(4, 4, o); this.none = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.none.needsUpdate = true;
    this.mask = M({ m: t(), depth: t(), cl: t(), s: { value: new THREE.Vector2() }, asp: { value: 1 } }, 'varying vec2 v;uniform sampler2D m,depth,cl;uniform vec2 s;uniform float asp;void main(){float sky=step(.99999,texture2D(depth,v).x),a=texture2D(cl,v).a;vec3 c=min(texture2D(m,v).rgb,vec3(2.2));float l=max(c.r,max(c.g,c.b)),d=length((v-s)*vec2(asp,1.));gl_FragColor=vec4(c*smoothstep(.35,1.4,l)*sky*(1.-a*.88)*exp(-d*d*7.),1.);}');
    this.smear = M({ m: t(), s: { value: new THREE.Vector2() }, len: { value: 1 } }, 'varying vec2 v;uniform sampler2D m;uniform vec2 s;uniform float len;void main(){vec2 d=(s-v)*len/float(N);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec2 p=v+d*j;vec3 c=vec3(0.);float w=1.,q=0.;for(int i=0;i<N;i++){c+=texture2D(m,clamp(p,0.,1.)).rgb*w;q+=w;w*=.965;p+=d;}gl_FragColor=vec4(c/q,1.);}', { defines: { N: touch ? 14 : 28 } });
    this.lay = M({ m: t(), k: { value: 1 }, tint: { value: new THREE.Color() } }, 'varying vec2 v;uniform sampler2D m;uniform float k;uniform vec3 tint;void main(){vec3 c=texture2D(m,v).rgb;gl_FragColor=vec4(c/(1.+max(c.r,max(c.g,c.b))*.8)*tint*k,1.);}', { blending: THREE.AdditiveBlending, transparent: true });
  }
  // sun: { d: direction, c: colour, k: strength }
  run(pass, main, to, cam, scene, sun, bloom) {
    if (!sun || !sun.k || !main.depthTexture) return; cam.getWorldDirection(_d); const f = _d.dot(_s.copy(sun.d).normalize()); if (f < .12) return; _s.multiplyScalar(cam.far * .5).add(cam.position).project(cam); const x = _s.x * .5 + .5, y = _s.y * .5 + .5, out = Math.max(Math.abs(_s.x), Math.abs(_s.y)), k = sun.k * Math.min(1, (f - .12) * 4) * Math.max(0, Math.min(1, 2.1 - out)); if (k < .01) return;
    const w = Math.max(2, main.width >> 2), h = Math.max(2, main.height >> 2); if (this.a.width !== w || this.a.height !== h) { this.a.setSize(w, h); this.b.setSize(w, h); }
    let u = this.mask.uniforms; u.m.value = main.texture; u.depth.value = main.depthTexture; u.cl.value = scene.userData.clouds?.rt.texture || this.none; u.s.value.set(x, y); u.asp.value = w / h; pass(this.mask, this.a);
    u = this.smear.uniforms; u.s.value.set(x, y); u.m.value = this.a.texture; u.len.value = .92; pass(this.smear, this.b); u.m.value = this.b.texture; u.len.value = .16; pass(this.smear, this.a);
    u = this.lay.uniforms; u.m.value = this.a.texture; u.k.value = k / Math.max(.2, bloom); u.tint.value.copy(sun.c); pass(this.lay, to, true);
  }
}
