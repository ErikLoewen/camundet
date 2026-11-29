'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

test('shared ZIP installs, updates and uninstalls with native host tools', { skip: !process.env.CAMUNDET_PACKAGE_DIR }, t => {
  const source = path.resolve(process.env.CAMUNDET_PACKAGE_DIR);
  const root = fs.realpathSync(fs.mkdtempSync(path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'camundet-package-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const home = path.join(root, 'home with spaces ü'), bundle = path.join(root, 'extracted package');
  fs.mkdirSync(home);
  fs.mkdirSync(bundle);
  fs.cpSync(path.join(source, 'camundet'), path.join(bundle, 'camundet'), { recursive: true });
  const windows = process.platform === 'win32', mac = process.platform === 'darwin';
  const script = windows ? 'install.ps1' : 'install.sh';
  fs.copyFileSync(path.join(source, script), path.join(bundle, script));
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: path.join(home, 'xdg config') };
  delete env.BASH_ENV;
  delete env.ENV;
  if (windows) {
    for (const key of ['APPDATA', 'LOCALAPPDATA', 'ProgramFiles', 'ProgramFiles(x86)']) {
      env[key] = path.join(home, key);
      fs.mkdirSync(env[key]);
    }
  } else env.PATH = '/usr/bin:/bin:/usr/sbin:/sbin';
  const parent = windows ? path.join(env.APPDATA, 'camunda-modeler/resources/plugins')
    : mac ? path.join(home, 'Library/Application Support/camunda-modeler/resources/plugins')
      : path.join(env.XDG_CONFIG_HOME, 'camunda-modeler/resources/plugins');
  const target = path.join(parent, 'camundet');
  const run = args => {
    const command = windows ? 'pwsh' : process.env.INSTALLER_BASH || '/bin/bash';
    const options = windows ? ['-NoProfile', '-NonInteractive', '-File', path.join(bundle, script)] : [path.join(bundle, script)];
    const result = spawnSync(command, [...options, ...args], { env, cwd: bundle, encoding: 'utf8', timeout: 30000 });
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  };
  const metadata = JSON.parse(fs.readFileSync(path.join(source, 'BUILD.json')));
  assert.equal(metadata.version, require('../package.json').version);
  const payload = path.join(bundle, 'camundet');
  const files = fs.readdirSync(payload, { recursive: true }).filter(name => fs.statSync(path.join(payload, name)).isFile());
  const verify = () => {
    for (const name of files) assert.deepEqual(fs.readFileSync(path.join(target, name)), fs.readFileSync(path.join(payload, name)), name);
  };
  fs.mkdirSync(path.join(parent, 'unrelated-plugin'), { recursive: true });
  const foreign = path.join(parent, 'unrelated-plugin/index.js'), model = path.join(home, 'model.bpmn');
  fs.writeFileSync(foreign, 'unrelated plugin'); fs.writeFileSync(model, 'user model');
  if (!windows) {
    const result = spawnSync('/bin/bash', ['-c', 'uname -s; uname -m; /bin/bash --version; command -v cp mv rm mkdir mktemp dirname grep'], { env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    console.log('Native installer tools:\n' + result.stdout);
    if (mac) {
      assert.match(result.stdout, /^Darwin\n/);
      assert.match(result.stdout, /version 3\.2\./);
      for (const tool of ['cp', 'mv', 'rm', 'mkdir', 'mktemp', 'dirname', 'grep']) assert.match(result.stdout, new RegExp('^/(?:usr/)?bin/' + tool + '$', 'm'));
    }
  }
  run([]); verify();
  fs.writeFileSync(path.join(target, '.camundet-package'), 'CaMundet 0.1.0\n');
  run([]); verify();
  run(windows ? ['-Uninstall'] : ['--uninstall']);
  assert.equal(fs.existsSync(target), false);
  assert.equal(fs.readFileSync(foreign, 'utf8'), 'unrelated plugin');
  assert.equal(fs.readFileSync(model, 'utf8'), 'user model');
  assert.deepEqual(fs.readdirSync(parent).filter(name => name.startsWith('.camundet-')), []);
  console.log(JSON.stringify({ platform: process.platform, arch: process.arch, node: process.version, sourceCommit: metadata.sourceCommit, verifiedPayloadFiles: files.length }));
});
