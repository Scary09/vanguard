// lists what is written but not recorded: node tools/unrecorded.mjs script.tsv [skip,parts]
import fs from 'fs';
const R = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n').map(l => l.split('\t')), h = new Set(fs.readdirSync('voices').map(f => f.replace('.mp3', ''))), M = R.filter(r => r[3] && !h.has(r[1])), g = {}, skip = (process.argv[3] || '').split(',');
for (const r of M) { (g[r[0]] ??= [0, 0]); g[r[0]][0]++; g[r[0]][1] += r[3].length; } console.log(g); let last = ''; for (const r of M) { if (skip.includes(r[0])) continue; const k = r[0] + '/' + r[2]; if (k !== last) { console.log('## ' + k); last = k; } console.log(r[3]); }
