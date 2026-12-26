// Which recording belongs to which line. Shared by the game and by the voice desk, so both always agree.
const WHO = { 'Bridge': 'park', 'Commander Vale': 'vale', 'Sergeant Miller': 'miller', 'Major Reyes': 'reyes', 'Marshal Dray': 'dray', 'Earth Control': 'control', 'Frigate Sabre': 'sabre', 'Captain Sato': 'sato', 'Resolute': 'resolute', 'Captain Oduya': 'oduya', 'Frigate Kite': 'sabre', 'Transport Lark': 'lark', 'Cobalt Lead': 'cobalt' };
export const charOf = who => WHO[who] || who.toLowerCase().replace(/[^a-z]+/g, '-');
// What is read aloud: no key names, and a line that is cut off sounds cut off.
export const spoken = s => { s = s.replace(/ (A or D|Q)!$/, '').replace(/- /g, '— ').trim(); return s.endsWith('-') ? s.slice(0, -1) + '—' : /[.!?…,"']$/.test(s) ? s : s + '—'; };
export const voiceId = (who, text) => { let h = 2166136261; const s = charOf(who) + '|' + spoken(text).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return charOf(who) + '-' + h.toString(36); };
