// Final image: scene -> bloom chain -> grade (exposure, tint, contrast, speed blur, vignette, grain).
// Each scene can carry its own look in scene.userData.grade.
import * as THREE from 'three';
import { save } from './save.js';
import { gfx, Rays } from './air.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DEF = { exp: 1, bloom: .55, tint: [1, 1, 1], shadow: [0, 0, 0], sat: 1.05, con: 1.08 };
// The lens, for scenes: impact frames, a shock wave that bends the picture, colour split, streaks on bright lights, motion blur.
const _c = new THREE.Vector3(), _f = new THREE.Vector3(), _g = new THREE.Vector3(), INK = [[1, .06], [2, .055], [3, .07]]; // three drawings, each held for a few frames
export const lens = {
  film: false, ink: 0, inkT: 9, set: INK, hue: new THREE.Color('#ff5a1c'), at: new THREE.Vector3(), c: new THREE.Vector2(.5, .5), wt: 9, wl: 1, ws: 0, wat: new THREE.Vector3(), w: new THREE.Vector4(), ca: 0, zoom: 0, ana: 0, seed: 0, mv: new THREE.Vector2(), last: null,
  impact(p, hue = '#ff5a1c', short) { this.at.copy(p); this.hue.set(hue); this.ca = 1; this.zoom = 1; this.seed = Math.random() * 90; if (save.settings.flash === false) return; this.inkT = 0; this.set = short ? INK.slice(0, 2) : INK; },
  wave(p, s = 1, len = 1.1) { this.wat.copy(p); this.wt = 0; this.wl = len; this.ws = s; },
  clear() { this.inkT = this.wt = 9; this.ca = this.zoom = this.ana = this.ink = 0; this.last = null; },
  update(dt, cam) {
    const pr = (p, o) => { _c.copy(p).project(cam); const ok = _c.z < 1; o.x = ok ? _c.x * .5 + .5 : .5; o.y = ok ? _c.y * .5 + .5 : .5; return ok; }; this.inkT += dt; let t = this.inkT; this.ink = 0; for (const [k, d] of this.set) { if (t < d) { this.ink = k; break; } t -= d; }
    if (this.ink || this.zoom > .01) pr(this.at, this.c); this.ca *= Math.exp(-3.2 * dt); this.zoom *= Math.exp(-4.5 * dt); if (this.wt < this.wl) { this.wt += dt; const k = Math.min(1, this.wt / this.wl), on = pr(this.wat, this.w); this.w.z = 1.5 * (1 - (1 - k) ** 2.2); this.w.w = on ? this.ws * Math.min(1, k * 7) * (1 - k) ** 1.5 * .075 : 0; } else this.w.w = 0;
    // motion blur from how far the view turned since the last picture; a cut is not a movement
    cam.getWorldDirection(_f); this.mv.set(0, 0); if (this.last && this.film && dt > 0 && _f.angleTo(this.last) < .3) { _g.copy(this.last).multiplyScalar(1e5).add(cam.position).project(cam); this.mv.set(-_g.x, -_g.y).multiplyScalar(.5 * .55 * Math.min(1.5, .0167 / dt)).clampLength(0, .07); } (this.last ||= new THREE.Vector3()).copy(_f); this.ana += ((this.film ? 1 : 0) - this.ana) * Math.min(1, dt * 5);
  },
};
// Smooths stair-step edges along their own direction (after FXAA). Works on squeezed light, so a hot pixel cannot sparkle.
const SMOOTH = `vec3 sq(vec2 p){vec3 c=texture2D(m,p).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
      vec3 smoothed(vec2 p){vec2 q=px*.625;const vec3 W=vec3(.3,.59,.11);vec3 M=sq(p);float a=dot(sq(p+vec2(-q.x,q.y)),W),b=dot(sq(p+q),W),e=dot(sq(p-q),W),f=dot(sq(p+vec2(q.x,-q.y)),W),o=dot(M,W),lo=min(o,min(min(a,b),min(e,f))),hi=max(o,max(max(a,b),max(e,f)));vec3 r=M;
      if(hi-lo>max(.02,hi*.09)){vec2 d=vec2(-((a+b)-(e+f)),(a+e)-(b+f));d=clamp(d/(min(abs(d.x),abs(d.y))+max((a+b+e+f)*.03,.008)),-8.,8.)*q;vec3 A=.5*(sq(p-d*.1667)+sq(p+d*.1667)),B=A*.5+.25*(sq(p-d*.5)+sq(p+d*.5));float l=dot(B,W);r=l<lo||l>hi?A:B;}
      return r/max(.02,1.-max(r.r,max(r.g,r.b)));}
      `;
export class Post {
  constructor(renderer, lite) {
    this.r = renderer; this.lite = lite; this.n = lite ? 3 : 6; this.skip = lite ? 1 : 0; /* phones: the glow starts from a quarter-size picture */ this.speed = 0; this.t = 0; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.sc = new THREE.Scene(); this.sc.add(this.quad);
    const small = lite && renderer.extensions.has('EXT_color_buffer_float') ? { type: THREE.UnsignedInt101111Type, format: THREE.RGBFormat } : { type: THREE.HalfFloatType }, T = o => new THREE.WebGLRenderTarget(4, 4, { ...small, ...o });/* half the memory traffic on phones */ this.main = T({ samples: lite ? 0 : 4 }); this.main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.rays = new Rays(); this.down = Array.from({ length: this.n }, () => T({ depthBuffer: false })); this.up = Array.from({ length: this.n - 1 }, () => T({ depthBuffer: false }));
    const M = (u, f, x) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: f, depthTest: false, depthWrite: false, toneMapped: false, ...x }), t = () => ({ value: null }), px = () => ({ value: new THREE.Vector2() });
    this.dn = M({ m: t(), px: px(), first: { value: 0 } }, /* the first step weighs each sample against its own brightness, so one hot pixel cannot make the whole glow flicker */ 'varying vec2 v;uniform sampler2D m;uniform vec2 px;uniform float first;vec4 S(vec2 o){vec3 c=texture2D(m,v+px*o).rgb;float w=1.;if(first>.5){c=min(c,vec3(14.));w=1./(1.+max(c.r,max(c.g,c.b)));}return vec4(c*w,w);}void main(){vec4 c=S(vec2(0.))*4.;c+=S(vec2(1.))+S(vec2(-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.));' + (lite ? '' : 'c+=(S(vec2(2.,0.))+S(vec2(-2.,0.))+S(vec2(0.,2.))+S(vec2(0.,-2.)))*.5+(S(vec2(2.))+S(vec2(-2.))+S(vec2(2.,-2.))+S(vec2(-2.,2.)))*.25;') + 'c.rgb/=c.w;if(first>.5){float l=max(c.r,max(c.g,c.b)),k=clamp(l-.7,0.,1.);c.rgb*=max(l-1.05,k*k*.5)/max(l,1e-4);}gl_FragColor=vec4(c.rgb,1.);}');
    this.upm = M({ m: t(), b: t(), px: px() }, 'varying vec2 v;uniform sampler2D m,b;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float w=(2.-abs(float(i)))*(2.-abs(float(j)));c+=texture2D(m,v+px*vec2(float(i),float(j))).rgb*w;}gl_FragColor=vec4(c/16.*.8+texture2D(b,v).rgb*.9,1.);}');
    const F = s => lite ? s.replace('i<5;i++){float q=float(i)*.25;', 'i<3;i++){float q=float(i)*.5;').replace('c*=.2;}', 'c*=.333;}').replace('i<8;i++){float q=(float(i)+j)/8.;', 'i<4;i++){float q=(float(i)+j)/4.;').replace('c*=.125;}', 'c*=.25;}').replace('else c=texture2D(m,u0).rgb;', 'else c=smoothed(u0);').replace('void main(){vec2 u0=v;', SMOOTH + 'void main(){vec2 u0=v;').replace('if(k>.0004){', 'if(k>99.){').replace('gl_FragColor.rgb+=(g-.5)*.022;', 'gl_FragColor.rgb+=(g-.5)*.004;').replace('i=-12;i<=12;i++){float x=float(i);', 'i=-5;i<=5;i++){float x=float(i)*2.4;').replace('*.0105,vec3(.5))', '*.0252,vec3(.5))') : s; // phones: fewer samples in the blurs, smoothed edges, no film grain
    this.fin = M({ m: t(), b: t(), bloom: { value: .5 }, e: { value: 1 }, tint: { value: new THREE.Vector3(1, 1, 1) }, sh: { value: new THREE.Vector3() }, sat: { value: 1 }, con: { value: 1 }, sp: { value: 0 }, t: { value: 0 }, asp: { value: 1 }, ink: { value: 0 }, seed: { value: 0 }, hue: { value: lens.hue }, ctr: { value: lens.c }, wv: { value: lens.w }, mv: { value: lens.mv }, ca: { value: 0 }, zm: { value: 0 }, ana: { value: 0 }, px: px() }, F(`varying vec2 v;uniform sampler2D m,b;uniform float bloom,e,sat,con,sp,t,asp;uniform vec3 tint,sh,hue;uniform float ink,seed,ca,zm,ana;uniform vec2 ctr,mv,px;uniform vec4 wv;
      float h1(float n){return fract(sin(n*91.7+seed)*43758.5);}float lm(vec2 p){return dot(texture2D(m,p).rgb,vec3(.3,.6,.1));}
      vec3 draw(vec2 u){vec2 q=(u-ctr)*vec2(asp,1.);float r=length(q),a=atan(q.y,q.x)*.1591549+.5;
        float l=lm(u),e=abs(lm(u+vec2(px.x,0.))-lm(u-vec2(px.x,0.)))+abs(lm(u+vec2(0.,px.y))-lm(u-vec2(0.,px.y)));float edge=smoothstep(.05,.2,e/(l+.12));
        float n=150.,c=floor(a*n),f=abs(fract(a*n)-.5)*2.,st=.2+.75*h1(c+ink*31.),ray=step(.62,h1(c*1.7+ink*7.))*smoothstep(st,st+.5,r)*step(f,.25+r*.7);
        float body=smoothstep(.10,.16,l),hot=smoothstep(.75,.95,l);vec3 paper=vec3(.97,.95,.9),black=vec3(.012,.01,.014);float core=1.-smoothstep(.05,.13+.05*h1(c+3.),r);
        if(ink<1.5){vec3 k=mix(paper,black,max(body*(1.-hot),max(edge,ray)));return mix(k,paper,core);}
        if(ink<2.5){vec3 k=mix(black,paper,max(edge*.9,hot));k=mix(k,hue,ray*.9);return mix(k,vec3(1.),core);}
        vec3 k=mix(hue,black,max(body*(1.-hot),ray));k=mix(k,paper,max(hot,edge*body));return mix(k,vec3(1.),core);}
      void main(){vec2 u0=v;if(ink>.5){gl_FragColor=vec4(draw(v),1.);return;}
      if(wv.w>.0005){vec2 q=(v-wv.xy)*vec2(asp,1.);float R=length(q),x=(R-wv.z)/(.05+wv.z*.09);u0-=q/max(R,.001)/vec2(asp,1.)*exp(-x*x)*wv.w*sign(-x+.35);}
      vec2 d=v-.5;float r=dot(d*vec2(min(asp,1.6),1.),d*vec2(min(asp,1.6),1.));vec3 c;float k=sp*smoothstep(.04,.5,r)*.05;
      if(k>.0004){c=vec3(0.);for(int i=0;i<5;i++){float q=float(i)*.25;vec2 p=v-d*k*q;c+=vec3(texture2D(m,p-d*k*.12).r,texture2D(m,p).g,texture2D(m,p+d*k*.12).b);}c*=.2;}
      else if(zm+ca>.02||dot(mv,mv)>1e-6){c=vec3(0.);vec2 o=u0-ctr;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);for(int i=0;i<8;i++){float q=(float(i)+j)/8.;vec2 p=u0-o*zm*.13*q+mv*(q-.5);vec2 s=(u0-.5)*ca*.016;c+=vec3(texture2D(m,p+s).r,texture2D(m,p).g,texture2D(m,p-s).b);}c*=.125;}
      else c=texture2D(m,u0).rgb;
      c+=texture2D(b,u0).rgb*bloom;
      if(ana>.02){vec3 k=vec3(0.);for(int i=-12;i<=12;i++){float x=float(i);vec3 g=texture2D(b,u0+vec2(x*.0145,0.)).rgb;k+=max(vec3(0.),g-1.1)*exp(-x*x*.0145);}c+=min(k*vec3(.5,.7,1.)*.0105,vec3(.5))*ana;}if(ana>.02){float L=max(c.r,max(c.g,c.b));c*=mix(1.,1./(1.+max(0.,L-.75)*.62),ana);} c*=e*tint;float l=dot(c,vec3(.2126,.7152,.0722));c=max(vec3(0.),mix(vec3(l),c,sat));c+=sh*exp(-l*5.);c*=1.-.5*smoothstep(.12,.75,r);gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb=mix(vec3(.42),gl_FragColor.rgb,con);float g=fract(sin(dot(gl_FragCoord.xy+t*61.,vec2(12.9898,78.233)))*43758.5453);gl_FragColor.rgb+=(g-.5)*.022;}`), { toneMapped: true });
  }
  resize(w, h) { this.main.setSize(w, h); this.fin.uniforms.asp.value = w / h; let a = w >> this.skip, b = h >> this.skip; for (let i = 0; i < this.n; i++) { a = Math.max(2, a >> 1); b = Math.max(2, b >> 1); this.down[i].setSize(a, b); if (i < this.n - 1) this.up[i].setSize(a, b); } }
  #pass(mat, to, keep) { const r = this.r, c = r.autoClear; this.quad.material = mat; r.autoClear = !keep; r.setRenderTarget(to); r.render(this.sc, this.cam); r.autoClear = c; }
  compile(scene, camera) { this.r.setRenderTarget(this.main); this.r.compile(scene, camera); this.r.setRenderTarget(null); }
  render(scene, camera) {
    const r = this.r, G = { ...DEF, ...scene.userData.grade }; r.setRenderTarget(this.main); r.render(scene, camera); let src = this.main;
    for (let i = 0; i < this.n; i++) { const u = this.dn.uniforms; u.m.value = src.texture; const o = !i && this.skip ? 1.1 : .75; u.px.value.set(o / src.width, o / src.height); u.first.value = i ? 0 : 1; this.#pass(this.dn, this.down[i]); src = this.down[i]; }
    for (let i = this.n - 2; i >= 0; i--) { const u = this.upm.uniforms; u.m.value = src.texture; u.b.value = this.down[i].texture; u.px.value.set(1 / src.width, 1 / src.height); this.#pass(this.upm, this.up[i]); src = this.up[i]; }
    if (gfx()) this.rays.run((m, to, keep) => this.#pass(m, to, keep), this.main, src, camera, scene, scene.userData.sun, G.bloom);
    const u = this.fin.uniforms; u.m.value = this.main.texture; u.b.value = src.texture; u.bloom.value = G.bloom; u.e.value = G.exp; u.tint.value.set(...G.tint); u.sh.value.set(...G.shadow); u.sat.value = G.sat; u.con.value = G.con; u.sp.value = this.speed; u.ink.value = lens.ink; u.seed.value = lens.seed; u.ca.value = lens.ca; u.zm.value = lens.zoom; u.ana.value = Math.max(lens.ana, scene.userData.sun ? gfx() * .24 : 0); u.px.value.set(1.6 / this.main.width, 1.6 / this.main.height); u.t.value = (this.t = (this.t + .137) % 7); this.#pass(this.fin, null);
  }
}

// Fog that thins with height and glows toward the sun. The sun's compass direction travels inside the density value: index + density * 100.
export const packFog = (density, az) => (Math.round(((az % 6.28319 + 6.28319) % 6.28319) / 6.28319 * 32) % 32) + Math.min(.95, density * 100);
export const SUN_EL = .38;
export const HAZE = 'vec3 haze(vec3 c,vec3 n,vec3 s){float k=max(0.,dot(n,s));return c*(.74+.26*smoothstep(-1.,1.,dot(n,s))+.55*pow(k,5.)+1.1*pow(k,28.));}';
const C = THREE.ShaderChunk;
C.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vFogV;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\nvFogV=mvPosition.xyz;\n#endif';
C.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor;varying vec3 vFogV;\n${HAZE}\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear,fogFar;\n#endif\n#endif`;
C.fog_fragment = `#ifdef USE_FOG
#ifdef FOG_EXP2
{float fi=floor(fogDensity),fd=(fogDensity-fi)*.01,L=length(vFogV);vec3 w=vFogV*mat3(viewMatrix);float y0=cameraPosition.y,y1=y0+w.y,hh=(exp(-max(0.,y0)*.0021)+exp(-max(0.,y1)*.0021))*.5,od=fd*L*(.5+1.05*hh),f=1.-exp(-od*od);float a=fi*.19634954;vec3 s=normalize(vec3(-sin(a),${SUN_EL},-cos(a)));gl_FragColor.rgb=mix(gl_FragColor.rgb,haze(fogColor,w/max(L,.001),s),f);}
#else
{float f=smoothstep(fogNear,fogFar,length(vFogV));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,f);}
#endif
#endif`;
