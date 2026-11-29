'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const version = require('../package.json').version;
const bash = process.env.INSTALLER_BASH || '/bin/bash';
const systemPath = '/usr/bin:/bin:/usr/sbin:/sbin';

function fixture(t, platform) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'camundet-installer-')));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const home = path.join(root, 'home with spaces ü'), bundle = path.join(root, 'package with spaces');
  const bin = path.join(root, 'bin'), payload = path.join(bundle, 'camundet');
  for (const directory of [home, bin, path.join(payload, 'plugin')]) fs.mkdirSync(directory, { recursive: true });
  fs.copyFileSync(path.join(__dirname, '../packaging/install.sh'), path.join(bundle, 'install.sh'));
  fs.writeFileSync(path.join(payload, '.camundet-package'), 'CaMundet ' + version + '\n');
  fs.writeFileSync(path.join(payload, 'plugin/index.js'), '// New synthetic payload.\n', { mode: 0o644 });
  fs.writeFileSync(path.join(bin, 'uname'), '#!/bin/sh\nprintf "%s\\n" "$CAMUNDET_TEST_PLATFORM"\n', { mode: 0o755 });
  const env = { ...process.env, HOME: home, XDG_CONFIG_HOME: '', PATH: bin + path.delimiter + systemPath, CAMUNDET_TEST_PLATFORM: platform };
  delete env.BASH_ENV;
  delete env.ENV;
  const parent = platform === 'Darwin'
    ? path.join(home, 'Library/Application Support/camunda-modeler/resources/plugins')
    : path.join(home, '.config/camunda-modeler/resources/plugins');
  const target = path.join(parent, 'camundet');
  const run = (args = [], input = '') => spawnSync(bash, [path.join(bundle, 'install.sh'), ...args], { env, input, encoding: 'utf8', timeout: 10000 });
  const old = (directory = target) => {
    fs.mkdirSync(path.join(directory, 'plugin'), { recursive: true });
    fs.writeFileSync(path.join(directory, '.camundet-package'), 'CaMundet 0.1.0\n');
    fs.writeFileSync(path.join(directory, 'plugin/index.js'), '// Previous synthetic payload.\n');
  };
  const fail = command => {
    const real = spawnSync('/bin/sh', ['-c', 'command -v ' + command], { env: { ...env, PATH: systemPath }, encoding: 'utf8' });
    assert.equal(real.status, 0);
    env.CAMUNDET_TEST_REAL_COMMAND = real.stdout.trim();
    const body = command === 'cp' ? 'exit 73\n' : [
      'case "$2" in',
      '  */.camundet-install.*/camundet) exit 74 ;;',
      '  */.camundet-install.*/previous) [ "$CAMUNDET_TEST_FAIL_ROLLBACK" != 1 ] || exit 75 ;;',
      'esac',
      'exec "$CAMUNDET_TEST_REAL_COMMAND" "$@"', ''
    ].join('\n');
    fs.writeFileSync(path.join(bin, command), '#!/bin/sh\n' + body, { mode: 0o755 });
  };
  return { root, home, bundle, payload, parent, target, env, run, old, fail };
}

function succeeds(result) {
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stdout + result.stderr);
}
function fails(result) {
  assert.ifError(result.error);
  assert.notEqual(result.status, 0, result.stdout + result.stderr);
}
function previous(target) {
  assert.equal(fs.readFileSync(path.join(target, 'plugin/index.js'), 'utf8'), '// Previous synthetic payload.\n');
  assert.equal(fs.readFileSync(path.join(target, '.camundet-package'), 'utf8'), 'CaMundet 0.1.0\n');
}
function noStages(parent) {
  assert.deepEqual(fs.readdirSync(parent).filter(name => name.startsWith('.camundet-')), []);
}

for (const platform of ['Linux', 'Darwin']) {
  test(platform + ' shell installer uses platform paths and safe replacement', { skip: process.platform === 'win32' }, async t => {
    await t.test('default install, update and uninstall preserve unrelated files', t => {
      const f = fixture(t, platform);
      if (platform === 'Darwin') {
        f.env.XDG_CONFIG_HOME = path.join(f.home, 'ignored-xdg');
        const executable = path.join(f.home, 'Applications/Camunda Modeler.app/Contents/MacOS/Camunda Modeler');
        fs.mkdirSync(path.dirname(executable), { recursive: true });
        fs.writeFileSync(executable, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
      }
      fs.mkdirSync(path.join(f.parent, 'other-plugin'), { recursive: true });
      const foreign = path.join(f.parent, 'other-plugin/index.js'), model = path.join(f.home, 'model.bpmn');
      fs.writeFileSync(foreign, 'unrelated plugin'); fs.writeFileSync(model, 'user model');
      const result = f.run(); succeeds(result);
      assert.ok(result.stdout.includes('CaMundet v' + version + ' installiert:'));
      if (platform === 'Darwin') {
        assert.match(result.stdout, /Cmd\+Q/);
        assert.ok(result.stdout.includes('Camunda Modeler.app/Contents/MacOS/Camunda Modeler'));
        assert.equal(fs.existsSync(f.env.XDG_CONFIG_HOME), false);
        assert.equal(fs.existsSync(path.join(f.home, '.config')), false);
      }
      assert.equal(fs.readFileSync(path.join(f.target, '.camundet-package'), 'utf8'), 'CaMundet ' + version + '\n');
      fs.writeFileSync(path.join(f.payload, 'plugin/index.js'), '// Updated synthetic payload.\n');
      succeeds(f.run());
      assert.equal(fs.readFileSync(path.join(f.target, 'plugin/index.js'), 'utf8'), '// Updated synthetic payload.\n');
      succeeds(f.run(['--uninstall']));
      assert.equal(fs.existsSync(f.target), false);
      assert.equal(fs.readFileSync(foreign, 'utf8'), 'unrelated plugin');
      assert.equal(fs.readFileSync(model, 'utf8'), 'user model');
      if (platform === 'Darwin') assert.equal(fs.readFileSync(path.join(f.home, 'Applications/Camunda Modeler.app/Contents/MacOS/Camunda Modeler'), 'utf8'), '#!/bin/sh\nexit 0\n');
      noStages(f.parent);
    });
    await t.test('explicit plugin directory takes priority for update and uninstall', t => {
      const f = fixture(t, platform), parent = path.join(f.home, 'custom profile ü/plugins');
      f.env.XDG_CONFIG_HOME = path.join(f.home, 'unused-xdg');
      f.old(path.join(parent, 'camundet'));
      succeeds(f.run(['--plugin-dir', parent]));
      assert.equal(fs.readFileSync(path.join(parent, 'camundet/.camundet-package'), 'utf8'), 'CaMundet ' + version + '\n');
      succeeds(f.run(['--uninstall', '--plugin-dir', parent]));
      assert.equal(fs.existsSync(path.join(parent, 'camundet')), false);
      assert.equal(fs.existsSync(f.parent), false);
      assert.equal(fs.existsSync(f.env.XDG_CONFIG_HOME), false);
      noStages(parent);
    });
    if (platform === 'Darwin') await t.test('app-bundle destinations are refused before creating directories', t => {
      const f = fixture(t, platform), app = path.join(f.home, 'Applications/Camunda Modeler.app');
      fs.mkdirSync(app, { recursive: true });
      const alias = path.join(f.home, 'app-link'); fs.symlinkSync(app, alias);
      for (const root of [app, alias]) {
        const parent = path.join(root, 'Contents/Resources/resources/plugins');
        for (const action of [[], ['--uninstall']]) {
          const result = f.run([...action, '--plugin-dir', parent]); fails(result);
          assert.match(result.stderr, /App-Bundles werden nicht verändert/);
        }
        assert.deepEqual(fs.readdirSync(app), []);
      }
    });
    await t.test('copy failure preserves installed version', t => {
      const f = fixture(t, platform); f.old(); f.fail('cp');
      fails(f.run()); previous(f.target); noStages(f.parent);
    });
    await t.test('failed replacement restores installed version', t => {
      const f = fixture(t, platform); f.old(); f.fail('mv');
      fails(f.run()); previous(f.target); noStages(f.parent);
    });
    await t.test('failed rollback retains recoverable backup', t => {
      const f = fixture(t, platform); f.old(); f.fail('mv'); f.env.CAMUNDET_TEST_FAIL_ROLLBACK = '1';
      const result = f.run(); fails(result);
      assert.match(result.stderr, /Die Wiederherstellung ist fehlgeschlagen/);
      const stages = fs.readdirSync(f.parent).filter(name => name.startsWith('.camundet-install.'));
      assert.equal(stages.length, 1);
      previous(path.join(f.parent, stages[0], 'previous'));
    });
    await t.test('unknown installations, symlinks and running bootstraps stay untouched', t => {
      const f = fixture(t, platform), parent = path.join(f.home, 'protected plugins');
      fs.mkdirSync(parent);
      const unknown = path.join(parent, 'camundet'); fs.mkdirSync(unknown);
      fs.writeFileSync(path.join(unknown, 'sentinel'), 'keep');
      for (const action of [[], ['--uninstall']]) fails(f.run([...action, '--plugin-dir', parent]));
      assert.equal(fs.readFileSync(path.join(unknown, 'sentinel'), 'utf8'), 'keep');
      fs.renameSync(unknown, path.join(parent, 'developer-copy'));
      fs.symlinkSync(path.join(parent, 'developer-copy'), unknown);
      for (const action of [[], ['--uninstall']]) fails(f.run([...action, '--plugin-dir', parent]));
      assert.ok(fs.lstatSync(unknown).isSymbolicLink()); fs.unlinkSync(unknown);
      f.old(unknown);
      const bootstrap = path.join(unknown, 'plugin/.camundet-runtime-123.js'); fs.writeFileSync(bootstrap, 'running');
      for (const action of [[], ['--uninstall']]) fails(f.run([...action, '--plugin-dir', parent]));
      previous(unknown); assert.equal(fs.readFileSync(bootstrap, 'utf8'), 'running'); noStages(parent);
    });
  });
}

test('Linux retains XDG, alternate profile and Flatpak path selection', { skip: process.platform === 'win32' }, async t => {
  await t.test('XDG_CONFIG_HOME overrides default', t => {
    const f = fixture(t, 'Linux'); f.env.XDG_CONFIG_HOME = path.join(f.home, 'xdg config');
    succeeds(f.run());
    assert.ok(fs.existsSync(path.join(f.env.XDG_CONFIG_HOME, 'camunda-modeler/resources/plugins/camundet/.camundet-package')));
    assert.equal(fs.existsSync(f.parent), false);
  });
  for (const directory of ['.config/camunda-modeler-custom/resources/plugins', '.var/app/io.camunda.Modeler/config/camunda-modeler/resources/plugins']) {
    await t.test(directory, t => {
      const f = fixture(t, 'Linux'), parent = path.join(f.home, directory); fs.mkdirSync(parent, { recursive: true });
      succeeds(f.run([], '2\n'));
      assert.ok(fs.existsSync(path.join(parent, 'camundet/.camundet-package')));
      assert.equal(fs.existsSync(f.target), false);
    });
  }
});
