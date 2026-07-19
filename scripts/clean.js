// =============================================================================
// StelaTour ERP - Clean Script
// Removes all dist, node_modules, and generated files
// =============================================================================

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const color = (c, text) => `\x1b[${c}m${text}\x1b[0m`;

const dirsToRemove = [
  'node_modules',
  'packages/database/node_modules',
  'packages/database/dist',
  'packages/shared/node_modules',
  'packages/shared/dist',
  'packages/auth/node_modules',
  'packages/auth/dist',
  'packages/pdf/node_modules',
  'packages/pdf/dist',
  'packages/ui/node_modules',
  'packages/ui/dist',
  'packages/reports/node_modules',
  'packages/reports/dist',
  'apps/api/node_modules',
  'apps/api/dist',
  'apps/web/node_modules',
  'apps/web/dist',
  'apps/desktop/node_modules',
  'apps/desktop/dist',
];

console.log(color('33', '=== StelaTour ERP - Clean ===\n'));

let removed = 0;
for (const dir of dirsToRemove) {
  const fullPath = path.join(ROOT, dir);
  if (fs.existsSync(fullPath)) {
    try {
      fs.rmSync(fullPath, { recursive: true, force: true });
      console.log(color('32', '  Removed:') + ` ${dir}`);
      removed++;
    } catch (err) {
      console.error(color('31', '  Failed:') + ` ${dir} - ${err.message}`);
    }
  }
}

console.log(color('32', `\n  Cleaned ${removed} directories\n`));
