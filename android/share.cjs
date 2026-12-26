// Hands Vanguard.apk to a phone on the home Wi-Fi, labelled as an app so it does not arrive as a .zip. Run: node android/share.cjs <your PC address>
const http = require('http'), fs = require('fs'), f = __dirname + '/../Vanguard.apk';
http.createServer((q, s) => {
  if (!['GET', 'HEAD'].includes(q.method) || !/^\/(Vanguard\.apk)?$/.test(q.url.split('?')[0])) { s.statusCode = 404; return s.end(); }
  s.writeHead(200, { 'Content-Type': 'application/vnd.android.package-archive', 'Content-Disposition': 'attachment; filename="Vanguard.apk"', 'Content-Length': fs.statSync(f).size, 'Cache-Control': 'no-store' });
  if (q.method === 'HEAD') s.end(); else fs.createReadStream(f).on('error', () => s.destroy()).pipe(s);
}).listen(5182, process.argv[2]);
