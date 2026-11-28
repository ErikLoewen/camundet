'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const sha256 = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const git = args => execFileSync('git', args, { encoding: 'utf8' }).trim();
const sourceMetadata = () => ({
  version: require('../package.json').version,
  sourceCommit: git(['rev-parse', 'HEAD']),
  sourceTreeDirty: Boolean(git(['status', '--porcelain'])),
  sourceCommitTime: git(['show', '-s', '--format=%cI', 'HEAD']),
  nodeVersion: process.version,
  lockfileSha256: sha256('package-lock.json'),
  runtimeBundleSha256: sha256('plugin/client.js')
});

function fileInventory(root) {
  return fs.readdirSync(root, { recursive: true }).filter(name => fs.statSync(path.join(root, name)).isFile())
    .map(name => ({ path: name.split(path.sep).join('/'), bytes: fs.statSync(path.join(root, name)).size, sha256: sha256(path.join(root, name)) }))
    .sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}

module.exports = { sha256, sourceMetadata, fileInventory };
