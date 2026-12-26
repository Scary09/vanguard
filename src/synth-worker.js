// Builds the sounds in the background and hands them over one by one.
import { MAKE } from './synth.js';
onmessage = e => { for (const k of e.data) { const d = Array.from({ length: MAKE[k][0] }, (_, i) => MAKE[k][1](i)); postMessage([k, d], d.map(x => x.buffer)); } };
