'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { app, protocol, shell } = require('electron');
const { SimulationService } = require('./simulation.cjs');

module.exports = function(bundle) {
  const simulations = new SimulationService();
  const exchange = import('./exchange.mjs').then(({ ExchangeService }) => new ExchangeService(simulations));
  const token = crypto.randomBytes(32).toString('hex');
  const script = path.join(__dirname, '.camundet-runtime-' + process.pid + '.js');
  const bootstrap = `window.CaMundetFiles = { async request(action, data) { const response = await fetch('camundet-files://local/' + action, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CaMundet-Token': '${token}' }, body: JSON.stringify(data) }); const result = await response.json(); if (!response.ok) throw new Error(result.error); return result; } };\n`;
  fs.writeFileSync(script, bootstrap + fs.readFileSync(bundle, 'utf8'), { mode: 0o600 });
  protocol.registerSchemesAsPrivileged([{ scheme: 'camundet-files', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } }]);
  app.whenReady().then(() => protocol.handle('camundet-files', async request => {
    const headers = { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type, X-CaMundet-Token', 'Access-Control-Allow-Methods': 'POST' };
    const reply = (value, status = 200) => new Response(JSON.stringify(value), { status, headers });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (request.headers.get('X-CaMundet-Token') !== token) return reply({ error: 'Kein Zugriff auf die Szenariodateien.' }, 403);
    try {
      const data = await request.json();
      const route = new URL(request.url).pathname;
      if (route === '/exchange/import-project') return reply(await (await exchange).importProject(data));
      const model = fs.realpathSync(data.modelPath);
      if (!/\.bpmn$/i.test(model) || !fs.statSync(model).isFile()) throw new Error('Bitte speichern Sie zuerst das BPMN-Modell.');
      if (route === '/exchange/export-project') return reply(await (await exchange).exportProject({ ...data, modelPath: model }));
      if (route === '/exchange/import-result') return reply(await (await exchange).importResult({ ...data, modelPath: model }));
      if (route === '/exchange/export-result') return reply(await (await exchange).exportResult({ ...data, modelPath: model }));
      if (route === '/exchange/parameters-equal') return reply((await exchange).parametersEqual(data));
      if (route === '/simulation/start') return reply(simulations.start(model, data.input));
      if (route === '/simulation/status') return reply(simulations.view(simulations.get(model, data.id)));
      if (route === '/simulation/cancel') return reply(simulations.cancel(model, data.id));
      if (route === '/simulation/latest') return reply(await simulations.latest(model));
      if (route === '/simulation/list') return reply(simulations.catalog(model));
      if (route === '/simulation/read') return reply(await simulations.read(model, data.id));
      const folder = fs.realpathSync(data.folder || path.dirname(model));
      const entries = fs.readdirSync(folder).filter(name => name.endsWith('.json') && !name.endsWith('.camundet.json')).flatMap(name => {
        const file = path.join(folder, name);
        if (fs.lstatSync(file).isSymbolicLink()) return [];
        try { const contents = fs.readFileSync(file, 'utf8'); const value = JSON.parse(contents); if (!name.endsWith('.scenario.json') && !(value.version === 1 && typeof value.name === 'string' && typeof value.model === 'string') && typeof value.extends !== 'string') return []; return [{ path: file, name: typeof value.name === 'string' ? value.name : name, description: typeof value.description === 'string' ? value.description : '', extends: typeof value.extends === 'string' ? value.extends : '', contents }]; }
        catch { return name.endsWith('.scenario.json') ? [{ path: file, name, error: 'Die Szenariodatei kann nicht gelesen werden.' }] : []; }
      });
      const action = new URL(request.url).pathname;
      if (action === '/list') return reply(entries);
      if (action !== '/trash') return reply({ error: 'Unbekannte Dateiaktion.' }, 400);
      const file = fs.realpathSync(data.path);
      if (path.dirname(file) !== folder || !file.endsWith('.json') || file.endsWith('.camundet.json') || file.split(path.sep).includes('fixtures') || !entries.some(entry => entry.path === file)) throw new Error('Diese Datei kann nicht gelöscht werden.');
      if (fs.readFileSync(file, 'utf8') !== data.contents) throw new Error('Das Szenario wurde extern geändert. Laden Sie die Liste neu.');
      if (entries.some(entry => entry.extends && path.resolve(folder, entry.extends) === file)) throw new Error('Ein abgeleitetes Szenario benötigt diese Basisdatei.');
      const metadata = file.replace(/\.json$/i, '.camundet.json');
      const current = fs.existsSync(metadata) ? fs.readFileSync(metadata, 'utf8') : null;
      if (current !== data.metadata) throw new Error('Die CaMundet-Einstellungen wurden extern geändert. Laden Sie das Szenario erneut.');
      // Move the pair to the operating system trash, never recursively delete directories.
      if (current !== null) await shell.trashItem(metadata);
      try { await shell.trashItem(file); }
      catch (error) { if (current !== null && !fs.existsSync(metadata)) fs.writeFileSync(metadata, current, { flag: 'wx' }); throw error; }
      return reply({ deleted: true });
    } catch (error) { return reply({ error: error.message }, 400); }
  })).catch(error => console.error('CaMundet file protocol:', error));
  app.once('will-quit', () => { simulations.dispose(); try { fs.unlinkSync(script); } catch {} });
  return path.relative(__dirname, script);
};
