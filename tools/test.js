/* Due suite esplicite: unit/API senza dipendenze e suite completa con jsdom. */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.join(__dirname, '..');
const unit = process.argv.includes('--unit');
const files = fs.readdirSync(path.join(root, 'test')).filter((name) => name.endsWith('.test.js'))
  .filter((name) => !unit || !/require\(['"]jsdom['"]\)/.test(fs.readFileSync(path.join(root, 'test', name), 'utf8')))
  .sort().map((name) => path.join(root, 'test', name));
const result = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...files], { stdio: 'inherit', cwd: root });
if (result.error) { console.error(result.error.message); process.exit(1); }
process.exit(result.status == null ? 1 : result.status);

