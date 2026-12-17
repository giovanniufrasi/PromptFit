/* Build locale del codice upstream invariato; nessun accesso npm/Turborepo. Node 24+. */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { stripTypeScriptTypes } = require('node:module');
const project = path.resolve(__dirname, '..');
const upstream = path.join(project, 'vendor/ecologits.js-3.0.0');
const src = path.join(upstream, 'packages/ecologits.js/src');
const output = path.join(project, 'vendor/ecologits-3.0.0.js');
const origin = JSON.parse(fs.readFileSync(path.join(upstream, 'PROMPTFIT_SOURCE.json'), 'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(upstream, 'spec/manifest.json'), 'utf8'));
const hash = (data) => crypto.createHash('sha256').update(data).digest('hex');
for (const [name, expected] of Object.entries(origin.files)) {
  if (hash(fs.readFileSync(path.join(upstream, name))) !== expected) throw new Error('Sorgente upstream modificato: ' + name);
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory()
    ? walk(path.join(dir, entry.name)) : [path.join(dir, entry.name)]);
}
function resolve(from, value) {
  if (!value.startsWith('.')) throw new Error('Dipendenza runtime esterna: ' + value);
  const name = path.posix.normalize(path.posix.join(path.posix.dirname(from), value));
  if (name.startsWith('../')) throw new Error('Import fuori dal pacchetto');
  return name;
}
const names = (text) => text.split(',').map((x) => x.trim()).filter(Boolean).map((value) => {
  const pair = value.split(/\s+as\s+/); return { imported: pair[0], local: pair[1] || pair[0] };
});
const modules = [];
for (const file of walk(src).filter((f) => f.endsWith('.ts')).sort()) {
  const id = path.relative(src, file).split(path.sep).join('/').replace(/\.ts$/, '.js');
  let code = stripTypeScriptTypes(fs.readFileSync(file, 'utf8'), { mode: 'transform' });
  const exports = [];
  code = code.replace(/^import\s*\{([^}]+)\}\s*from\s*["']([^"']+)["'];/gm, (_, bindings, target) =>
    'const {' + names(bindings).map((x) => x.imported + (x.local !== x.imported ? ': ' + x.local : '')).join(', ')
    + '} = require(' + JSON.stringify(resolve(id, target)) + ');');
  code = code.replace(/^export\s*\{([^}]*)\}\s*from\s*["']([^"']+)["'];/gm, (_, bindings, target) =>
    names(bindings).map((x) => 'exports.' + x.local + ' = require('
      + JSON.stringify(resolve(id, target)) + ').' + x.imported + ';').join('\n'));
  code = code.replace(/^export\s+(class|function|const|let|var)\s+([A-Za-z_$][\w$]*)/gm, (_, kind, name) => {
    exports.push(name); return kind + ' ' + name;
  });
  code = code.replace(/^export\s*\{\s*\};?/gm, '');
  if (/^(?:import|export)\s/m.test(code)) throw new Error('Sintassi modulo non gestita in ' + id);
  if (exports.length) code += '\nObject.assign(exports, {' + exports.join(', ') + '});\n';
  modules.push(JSON.stringify(id) + ': function(module, exports, require) {\n"use strict";\n' + code + '\n}');
}
const metadata = { package: origin.package, version: origin.packageVersion, archiveSha256: origin.archiveSha256,
  reference: manifest.reference, buildNode: process.versions.node };
const bundle = '/* EcoLogits.js 3.0.0 - upstream MPL-2.0. License and unmodified source: vendor/ecologits.js-3.0.0/. */\n'
  + '(function(root) {\n"use strict";\nconst modules = {\n' + modules.join(',\n') + '\n};\n'
  + 'const cache = Object.create(null);\nfunction load(id) { if(cache[id]) return cache[id].exports;'
  + ' if(!modules[id]) throw new Error("Modulo non incluso: "+id); const module={exports:{}};cache[id]=module;'
  + ' modules[id](module,module.exports,load);return module.exports; }\n'
  + 'const api=load("index.js");const PF=(root.PromptFit=root.PromptFit||{});PF.ecologits=api;'
  + 'PF.ecologitsBuild=Object.freeze(' + JSON.stringify(metadata) + ');'
  + 'if(typeof module!=="undefined" && module.exports) module.exports=api;\n'
  + '})(typeof globalThis!=="undefined"?globalThis:this);\n';
if (process.argv.includes('--check')) {
  if (!fs.existsSync(output) || fs.readFileSync(output, 'utf8') !== bundle) throw new Error('Bundle EcoLogits non aggiornato');
} else fs.writeFileSync(output, bundle);
console.log(JSON.stringify({ file: path.relative(project, output), modules: modules.length, bytes: Buffer.byteLength(bundle),
  sha256: hash(bundle), sourceArchiveSha256: origin.archiveSha256 }));

