'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const pkg = require('../package.json');
const { sourceMetadata, fileInventory } = require('./build-metadata.cjs');
const version = '6.7.4';
const digest = 'a549929319f9120716677c685535ca4671e4b937b5fdc87e2585f32d8eb30e8c';
const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

async function main() {
  const stage = path.resolve(process.argv[2] || 'dist/camundet-v' + pkg.version);
  const payload = path.join(stage, 'camundet');
  const source = sourceMetadata();
  const stagedSource = JSON.parse(fs.readFileSync(path.join(stage, 'BUILD.json'), 'utf8'));
  if (stagedSource.sourceCommit !== source.sourceCommit || stagedSource.sourceTreeDirty || source.sourceTreeDirty || stagedSource.lockfileSha256 !== source.lockfileSha256) throw new Error('Installer benötigt ein Paket aus demselben sauberen Quellcommit.');
  if (fs.readFileSync(path.join(payload, '.camundet-package'), 'utf8').trim() !== 'CaMundet ' + pkg.version) throw new Error('Paketversion stimmt nicht überein.');
  const runtimeFiles = fs.readdirSync('plugin', { recursive: true }).filter(name => !path.basename(name).startsWith('.camundet-runtime-') && fs.statSync(path.join('plugin', name)).isFile()).map(name => path.join('plugin', name));
  for (const file of [...runtimeFiles, 'src/results.js', 'assets/branding/logo.svg', 'assets/branding/signet.svg']) {
    if (sha256(path.join(payload, file)) !== sha256(file)) throw new Error('Paketstand ist veraltet: ' + file);
  }
  const cache = path.resolve(process.env.CAMUNDET_INNO_CACHE || path.join(os.homedir(), '.cache/camundet/inno-' + version));
  fs.mkdirSync(cache, { recursive: true });
  const env = { ...process.env, WINEPREFIX: path.join(cache, 'wine'), WINEDEBUG: '-all', WINEDLLOVERRIDES: 'mscoree,mshtml=' };
  const run = (command, args, options = {}) => execFileSync(command, args, { env, stdio: 'inherit', ...options });
  const native = process.platform === 'win32';
  const toolVersion = (command, args) => run(command, args, { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' }).split(/\r?\n/)[0];
  const toolVersions = { wine: native ? null : toolVersion('wine', ['--version']), python: toolVersion('python3', ['--version']), svgRenderer: toolVersion('rsvg-convert', ['--version']), ffmpeg: toolVersion('ffmpeg', ['-version']) };
  let compiler = process.env.ISCC_PATH;
  if (!compiler) {
    if (native) throw new Error('ISCC_PATH muss auf ISCC.exe von Inno Setup ' + version + ' zeigen.');
    compiler = path.join(cache, 'wine/drive_c/InnoSetup/ISCC.exe');
    if (!fs.existsSync(compiler)) {
      const installer = path.join(cache, 'innosetup-' + version + '.exe');
      if (!fs.existsSync(installer)) {
        const response = await fetch('https://github.com/jrsoftware/issrc/releases/download/is-6_7_4/innosetup-' + version + '.exe');
        if (!response.ok) throw new Error('Compiler-Download fehlgeschlagen: ' + response.status);
        fs.writeFileSync(installer, Buffer.from(await response.arrayBuffer()), { flag: 'wx' });
      }
      if (sha256(installer) !== digest) throw new Error('Compiler-Prüfsumme stimmt nicht überein.');
      run('wine', [installer, '/VERYSILENT', '/SUPPRESSMSGBOXES', '/NORESTART', '/SP-', '/DIR=C:\\InnoSetup']);
    }
  }
  const windowsPath = value => native ? path.resolve(value) : run('winepath', ['-w', path.resolve(value)], { stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' }).trim();
  const artwork = path.join(stage, 'installer-artwork');
  run('python3', ['scripts/installer-artwork.py', 'assets/branding', artwork]);
  const output = path.dirname(stage);
  const setup = path.join(output, 'CaMundet-v' + pkg.version + '-Setup.exe');
  if (fs.existsSync(setup)) throw new Error('Setup existiert bereits: ' + setup);
  const args = ['/DAppVersion=' + pkg.version, '/DPayloadDir=' + windowsPath(payload), '/DBrandDir=' + windowsPath(artwork), '/DOutputDir=' + windowsPath(output), windowsPath('packaging/camundet.iss')];
  if (native) run(compiler, args); else run('wine', [compiler, ...args]);
  fs.writeFileSync(setup + '.sha256', sha256(setup) + '  ' + path.basename(setup) + '\n');
  fs.writeFileSync(setup + '.build.json', JSON.stringify({ ...source, compiler: version, compilerDownloadSha256: digest, toolVersions, runtimeSourceCommit: source.sourceCommit, configurationSha256: sha256('packaging/camundet.iss'), runtimeBundleSha256: sha256(path.join(payload, 'plugin/client.js')), sha256: sha256(setup), payloadInventory: JSON.parse(fs.readFileSync(path.join(payload, 'DEPENDENCIES.json'), 'utf8')), payloadFiles: fileInventory(payload) }, null, 2) + '\n');
  console.log(setup);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
