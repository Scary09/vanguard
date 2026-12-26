// Builds the Windows app into "Vanguard Desktop". Run from the project folder: node desktop/build.mjs
import { execFileSync as run } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const K = (process.env.USERPROFILE || '').replaceAll('\\', '/') + '/android-build-tools/webview2', D = path.resolve('desktop'), O = path.resolve('Vanguard Desktop'), go = (c, a) => run(c, a, { stdio: ['ignore', 'inherit', 'inherit'] });
fs.mkdirSync(O, { recursive: true });
go(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', O + '/game', '--emptyOutDir', '--logLevel', 'error']);
go('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', D + '/icon.ps1', path.resolve('android/res/mipmap-xxxhdpi'), D + '\\vanguard.ico']);
for (const f of [K + '/lib/net462/Microsoft.Web.WebView2.Core.dll', K + '/lib/net462/Microsoft.Web.WebView2.WinForms.dll', K + '/runtimes/win-x64/native/WebView2Loader.dll']) fs.copyFileSync(f, O + '/' + path.basename(f));
go('C:/Windows/Microsoft.NET/Framework64/v4.0.30319/csc.exe', ['/nologo', '/target:winexe', '/platform:x64', '/optimize', '/out:' + O + '\\Vanguard.exe', '/win32icon:' + D + '\\vanguard.ico', '/win32manifest:' + D + '\\app.manifest', '/r:' + O + '\\Microsoft.Web.WebView2.Core.dll', '/r:' + O + '\\Microsoft.Web.WebView2.WinForms.dll', D + '\\Vanguard.cs']);
console.log('built', fs.readdirSync(O).join(', '));
