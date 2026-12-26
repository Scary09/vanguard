// Builds Vanguard.apk from the game. Run from the project folder: node android/build.mjs
// Needs Java and Google's Android platform 36 + build tools 36, unpacked in the folder below.
import { execFileSync as run } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const SDK = (process.env.USERPROFILE || '').replaceAll('\\', '/') + '/android-build-tools', JAR = SDK + '/platform/android-36/android.jar', T = SDK + '/tools/android-16/', W = SDK + '/work', here = path.resolve('android').replace(/\\/g, '/');
const go = (c, a, o) => run(c, a, { stdio: ['ignore', 'inherit', 'inherit'], ...o });
fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W + '/classes', { recursive: true });
go(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', W + '/assets/www', '--emptyOutDir', '--logLevel', 'warn']);
const v = JSON.parse(fs.readFileSync(here + '/version.json')); v.code++; 
go(T + 'aapt2.exe', ['compile', '--dir', here + '/res', '-o', W + '/res.zip']);
go(T + 'aapt2.exe', ['link', '-o', W + '/base.apk', '-I', JAR, '--manifest', here + '/AndroidManifest.xml', '--min-sdk-version', '26', '--target-sdk-version', '35', '--version-code', '' + v.code, '--version-name', v.name, W + '/res.zip']);
go('javac', ['--release', '17', '-Xlint:-options', '-classpath', JAR, '-d', W + '/classes', here + '/src/com/vanguard/game/MainActivity.java']);
const cls = fs.readdirSync(W + '/classes/com/vanguard/game').map(f => W + '/classes/com/vanguard/game/' + f);
go('java', ['-cp', T + 'lib/d8.jar', 'com.android.tools.r8.D8', '--release', '--lib', JAR, '--min-api', '26', '--output', W, ...cls]);
// aapt2 writes backslashes into the names on Windows and the phone then finds nothing, so Java's own packer adds the game's files.
go('jar', ['--update', '--file', 'base.apk', '--no-manifest', '--no-compress', 'classes.dex', 'assets'], { cwd: W });
const names = String(run('jar', ['--list', '--file', W + '/base.apk'], { maxBuffer: 1e8 })).split(/\r?\n/), files = fs.readdirSync(W + '/assets/www', { recursive: true, withFileTypes: true }).filter(e => e.isFile()).length;
if (!names.includes('assets/www/index.html') || names.filter(n => n.startsWith('assets/www/') && !n.endsWith('/')).length !== files) throw new Error('The game files are not in the .apk');
go(T + 'zipalign.exe', ['-P', '16', '4', W + '/base.apk', W + '/aligned.apk']);
// The signing key is made once and must be kept: Android only installs an update signed with the same key.
const KS = here + '/signing/vanguard.keystore', PW = here + '/signing/password.txt';
if (!fs.existsSync(KS)) { fs.mkdirSync(here + '/signing', { recursive: true }); fs.writeFileSync(PW, crypto.randomBytes(18).toString('hex')); go('keytool', ['-genkeypair', '-keystore', KS, '-storetype', 'PKCS12', '-storepass:file', PW, '-alias', 'vanguard', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '20000', '-dname', 'CN=Vanguard']); }
go('java', ['-jar', T + 'lib/apksigner.jar', 'sign', '--ks', KS, '--ks-pass', 'file:' + PW, '--out', 'Vanguard.apk', W + '/aligned.apk']); fs.rmSync('Vanguard.apk.idsig', { force: true });
go('java', ['-jar', T + 'lib/apksigner.jar', 'verify', '--print-certs', 'Vanguard.apk']);
fs.writeFileSync(here + '/version.json', JSON.stringify(v)); console.log('Vanguard.apk', v.name, 'build', v.code, (fs.statSync('Vanguard.apk').size / 1e6).toFixed(1) + ' MB');
