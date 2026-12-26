import { paint } from './planet-paint.js';
onmessage = e => { const o = paint(e.data.p, e.data.w); postMessage({ id: e.data.p.id, ...o }, [o.map.buffer, ...(o.normal ? [o.normal.buffer] : [])]); };
