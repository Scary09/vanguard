// One control state fed by mouse + keyboard or by touch.
import { save } from './save.js';
import { applyLayout } from './layout.js';
const q = new URLSearchParams(location.search);
export const isTouch = q.has('touch') || (navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches);
export const input = { x: 0, y: 0, fire: false, missile: false, boost: false, brake: false, press: {}, cursor: { x: 0, y: 0 }, active: false, locked: false, looking: false, lookX: 0, lookY: 0 };
const keys = {}; let mouseFire = false, stick = null, midLook = false, lookT = null;
const T = { fire: false, boost: false, brake: false, strike: false };
export const press = a => { input.press[a] = true; };
export const take = a => { const v = input.press[a]; input.press[a] = false; return v; };
export const clearInput = () => { for (const k in keys) keys[k] = false; input.press = {}; mouseFire = false; T.fire = T.boost = T.brake = T.strike = false; stick = lookT = null; midLook = false; input.looking = false; input.lookX = input.lookY = 0; input.cursor.x = input.cursor.y = 0; document.querySelectorAll('#touch .on').forEach(e => e.classList.remove('on')); const n = document.getElementById('nub'); if (n) n.style.transform = ''; };

const MAP = { KeyQ: 'flip', KeyE: 'swap', KeyR: 'flare', KeyA: 'rollL', KeyD: 'rollR', Space: 'missile', Digit1: 'strike', Digit2: 'wing', Digit3: 'repair', Digit4: 'rearm', Escape: 'pause', KeyP: 'pause' };
addEventListener('keydown', e => { if (!input.active) return; if (!e.repeat && MAP[e.code]) press(MAP[e.code]); keys[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', clearInput);
addEventListener('contextmenu', e => { if (input.active) e.preventDefault(); });
if (!isTouch) {
  // The mouse is captured in flight, so it can never slide out of the window. If the browser refuses, it falls back to pointer position.
  const view = document.getElementById('view'); document.addEventListener('pointerlockchange', () => { const was = input.locked; input.locked = document.pointerLockElement === view; if (was && !input.locked && input.active) press('pause'); });
  addEventListener('mousemove', e => { if (!input.active) return; if (midLook || keys.KeyC) { input.lookX = Math.max(-2.7, Math.min(2.7, input.lookX - e.movementX * .0042)); input.lookY = Math.max(-1, Math.min(.9, input.lookY - e.movementY * .0036)); return; } if (!input.locked) return; const c = input.cursor, k = .0036 * save.settings.sens; c.x += e.movementX * k; c.y += e.movementY * k; const l = Math.hypot(c.x, c.y); if (l > 1) { c.x /= l; c.y /= l; } });
  addEventListener('pointermove', e => { if (input.locked || midLook || keys.KeyC) return; const r = Math.min(innerWidth, innerHeight) * .38; let x = (e.clientX - innerWidth / 2) / r, y = (e.clientY - innerHeight / 2) / r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } input.cursor.x = x; input.cursor.y = y; });
  addEventListener('mousedown', e => { if (!input.active || e.target.closest?.('button')) return; if (!input.locked) lockMouse(); if (e.button === 1) { midLook = true; e.preventDefault(); } if (e.button === 0) mouseFire = true; if (e.button === 2) press('missile'); });
  let wheelT = 0; addEventListener('wheel', e => { if (!input.active || e.timeStamp - wheelT < 260 || Math.abs(e.deltaY) < 4) return; wheelT = e.timeStamp; press('swap'); }, { passive: true });
  addEventListener('mouseup', e => { if (e.button === 0) mouseFire = false; if (e.button === 1) midLook = false; });
  addEventListener('mousemove', e => { if (mouseFire && !(e.buttons & 1)) mouseFire = false; if (midLook && !(e.buttons & 4)) midLook = false; }); // released where we could not see it
}
export function lockMouse() { if (!isTouch) try { document.getElementById('view').requestPointerLock()?.catch?.(() => {}); } catch { /* not allowed here */ } }
export function freeMouse() { if (document.pointerLockElement) document.exitPointerLock(); }
export function bindTouch(root) {
  const look = root.querySelector('#look'); // second finger on open sky looks around
  look.addEventListener('pointerdown', e => { if (lookT) return; try { look.setPointerCapture(e.pointerId); } catch { /* synthetic */ } lookT = { id: e.pointerId, x: e.clientX, y: e.clientY }; }); look.addEventListener('pointermove', e => { if (!lookT || e.pointerId !== lookT.id) return; input.lookX = Math.max(-2.7, Math.min(2.7, (lookT.x - e.clientX) * .009)); input.lookY = Math.max(-1, Math.min(.9, (lookT.y - e.clientY) * .007)); }); for (const t of ['pointerup', 'pointercancel']) look.addEventListener(t, e => { if (lookT?.id === e.pointerId) lookT = null; });
  const zone = root.querySelector('#stick'), nub = root.querySelector('#nub'), ringEl = root.querySelector('#ring');
  const move = e => {
    const R = 58; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const l = Math.hypot(dx, dy); if (l > R) { dx *= R / l; dy *= R / l; }
    nub.style.transform = `translate(${dx}px,${dy}px)`; input.cursor.x = dx / R; input.cursor.y = dy / R;
  };
  const cap = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } };
  zone.addEventListener('pointerdown', e => { if (stick) return; cap(zone, e); stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; ringEl.style.left = e.clientX + 'px'; ringEl.style.top = e.clientY + 'px'; ringEl.classList.add('on'); move(e); });
  zone.addEventListener('pointermove', e => { if (stick && e.pointerId === stick.id) move(e); });
  const end = e => { if (!stick || e.pointerId !== stick.id) return; stick = null; input.cursor.x = input.cursor.y = 0; nub.style.transform = ''; ringEl.classList.remove('on'); applyLayout(); };
  zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end);
  root.querySelectorAll('[data-hold]').forEach(b => { const k = b.dataset.hold; b.addEventListener('pointerdown', e => { cap(b, e); T[k] = true; b.classList.add('on'); }); const up = () => { T[k] = false; b.classList.remove('on'); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up); });
  root.querySelectorAll('[data-press]').forEach(b => b.addEventListener('pointerdown', () => { let a = b.dataset.press; if (a === 'roll') a = input.cursor.x < -.1 ? 'rollL' : 'rollR'; press(a); b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 130); }));
}
{ const b = document.getElementById('s-strike'), up = () => { T.strike = false; }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch { /* synthetic */ } T.strike = true; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, up); }
export function pollInput(dt = .016) {
  input.looking = midLook || !!keys.KeyC || (!!lookT && Math.hypot(input.lookX, input.lookY) > .06); if (!input.looking && !lookT) { const q = 1 - Math.exp(-7 * dt); input.lookX -= input.lookX * q; input.lookY -= input.lookY * q; }
  if (input.locked && !input.looking) { const q = Math.exp(-.22 * dt); input.cursor.x *= q; input.cursor.y *= q; } // drifts gently back to straight ahead
  const c = input.cursor, dz = .07, curve = v => { const a = Math.abs(v); return a < dz ? 0 : Math.sign(v) * Math.pow((a - dz) / (1 - dz), 1.35); };
  let x = curve(c.x), y = -curve(c.y);
  if (keys.ArrowLeft) x = -1; if (keys.ArrowRight) x = 1; if (keys.ArrowUp) y = 1; if (keys.ArrowDown) y = -1;
  const s = save.settings; input.x = Math.max(-1, Math.min(1, x * (input.locked ? 1 : s.sens))); input.y = Math.max(-1, Math.min(1, y * (input.locked ? 1 : s.sens))) * (s.invert ? -1 : 1);
  input.strike = !!keys.Digit1 || T.strike; input.fire = mouseFire || T.fire || !!keys.KeyF; input.boost = !!(keys.KeyW || keys.ShiftLeft || keys.ShiftRight || T.boost); input.brake = !!(keys.KeyS || T.brake);
}
