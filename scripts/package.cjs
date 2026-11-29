'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const pkg = require('../package.json');
const { sourceMetadata, fileInventory } = require('./build-metadata.cjs');
execFileSync(process.execPath, ['scripts/build.cjs'], { stdio: 'inherit' });
const root = path.resolve('dist'), stage = path.join(root, 'camundet-v' + pkg.version);
if (fs.existsSync(stage)) throw new Error('Paketverzeichnis existiert bereits: ' + stage);
fs.mkdirSync(path.join(stage, 'camundet'), { recursive: true });
const target = path.join(stage, 'camundet');
for (const name of ['plugin', 'licenses']) fs.cpSync(name, path.join(target, name), { recursive: true, filter: source => !path.basename(source).startsWith('.camundet-runtime-') });
fs.mkdirSync(path.join(target, 'assets/branding'), { recursive: true });
for (const name of ['logo.svg', 'signet.svg']) fs.copyFileSync(path.join('assets/branding', name), path.join(target, 'assets/branding', name));
fs.mkdirSync(path.join(target, 'src')); fs.copyFileSync('src/results.js', path.join(target, 'src/results.js'));
const lock = require('../package-lock.json');
const inventory = [];
for (const [name, entry] of Object.entries(lock.packages).filter(([name]) => name)) {
  if (!['MIT', 'Apache-2.0'].includes(entry.license)) throw new Error('Lizenzprüfung erforderlich: ' + name);
  const installed = JSON.parse(fs.readFileSync(path.join(name, 'package.json')));
  if (installed.version !== entry.version) throw new Error('Abhängigkeit weicht vom Lockfile ab: ' + name);
  fs.cpSync(name, path.join(target, name), { recursive: true });
  inventory.push({ name: installed.name, version: installed.version, license: entry.license, integrity: entry.integrity });
}
for (const file of ['LICENSE', 'THIRD_PARTY_NOTICES.md']) fs.copyFileSync(file, path.join(target, file));
fs.writeFileSync(path.join(target, 'package.json'), JSON.stringify({ name: pkg.name, version: pkg.version, license: pkg.license, private: true }, null, 2));
fs.writeFileSync(path.join(target, '.camundet-package'), 'CaMundet ' + pkg.version + '\n');
fs.writeFileSync(path.join(target, 'index.js'), "'use strict';\nconst plugin = require('./plugin');\nmodule.exports = { ...plugin, style: './plugin/style.css', menu: './plugin/menu.js', script: './plugin/' + plugin.script };\n");
fs.writeFileSync(path.join(target, 'DEPENDENCIES.json'), JSON.stringify(inventory, null, 2));
for (const file of ['install.sh', 'install.ps1']) fs.copyFileSync('packaging/' + file, path.join(stage, file));
for (const file of ['README.md', 'README.de.md', 'LICENSE', 'THIRD_PARTY_NOTICES.md']) fs.copyFileSync(file, path.join(stage, file));
fs.cpSync('assets/branding', path.join(stage, 'assets/branding'), { recursive: true });
fs.cpSync('licenses', path.join(stage, 'licenses'), { recursive: true });
const internalDocs = new Set(['ARCHITEKTUR.md', 'BEARBEITUNGSZEITEN.md', 'MVP.md', 'RESSOURCEN.md', 'RELEASE-PRUEFUNG.md']);
fs.cpSync('docs', path.join(stage, 'docs'), { recursive: true, filter: source => !internalDocs.has(path.basename(source)) });
const rewriteLinks = (content, sourceDir, destDir) => content.replace(/\[[^\]]*\]\(([^)]+)\)/g, (match, link) => {
  if (/^(?:https?:|mailto:|#|data:)/.test(link)) return match;
  const target = path.normalize(path.join(destDir, link));
  if (fs.existsSync(path.join(stage, target))) return match;
  const sourceTarget = path.normalize(path.join(sourceDir, link));
  const remapped = path.relative(destDir, sourceTarget).split(path.sep).join('/');
  return fs.existsSync(path.join(stage, sourceTarget)) ? match.replace(link, remapped) : match;
});
for (const [source, destination] of [['docs/INSTALLATION.md', 'INSTALLATION.md'], ['docs/RELEASE-v' + pkg.version + '.md', 'RELEASE-NOTES.md'], ['docs/LIZENZPRUEFUNG.md', 'LIZENZPRUEFUNG.md'], ['docs/WINDOWS-ABNAHME.md', 'WINDOWS-ABNAHME.md']]) {
  const content = fs.readFileSync(source, 'utf8');
  fs.writeFileSync(path.join(stage, destination), rewriteLinks(content, path.dirname(source), '.'));
}
fs.chmodSync(path.join(stage, 'install.sh'), 0o755);
const metadata = sourceMetadata();
fs.writeFileSync(path.join(stage, 'BUILD.json'), JSON.stringify(metadata, null, 2) + '\n');
execFileSync('python3', ['-c', 'import pathlib,zipfile,sys\np=pathlib.Path(sys.argv[1]);z=zipfile.ZipFile(str(p)+".zip","x",zipfile.ZIP_DEFLATED,compresslevel=9)\nfor f in sorted(p.rglob("*")):\n if f.is_file(): z.write(f,str(f.relative_to(p.parent)))\nz.close()', stage]);
const zip = stage + '.zip';
fs.writeFileSync(zip + '.sha256', crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex') + '  ' + path.basename(zip) + '\n');
fs.writeFileSync(zip + '.build.json', JSON.stringify({ ...metadata, sha256: crypto.createHash('sha256').update(fs.readFileSync(zip)).digest('hex'), dependencies: inventory, files: fileInventory(stage) }, null, 2) + '\n');
console.log(zip);
if (process.argv.includes('--windows-installer')) execFileSync(process.execPath, ['scripts/windows-installer.cjs', stage], { stdio: 'inherit' });
