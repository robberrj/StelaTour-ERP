// =============================================================================
// StelaTour ERP - Build Script
// Builds all packages and apps in the correct order
// =============================================================================

const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const color = (c, text) => `\x1b[${c}m${text}\x1b[0m`;

function step(label, fn) {
  const start = Date.now();
  console.log(color('36', `\n[Build]`) + ` ${label}...`);
  try {
    fn();
    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    console.log(color('32', `  ✓ Done`) + ` (${elapsed}s)`);
  } catch (err) {
    console.error(color('31', `  ✗ Failed:`) + ` ${err.message}`);
    process.exit(1);
  }
}

function run(cmd, cwd) {
  execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, FORCE_COLOR: '1' } });
}

console.log(color('33', '=== StelaTour ERP - Build ===\n'));

// 1. Generate Prisma client
step('Generate Prisma Client', () => {
  run('npx prisma generate', path.join(ROOT, 'packages/database'));
});

// 2. Build shared package
step('Build @stelatour/shared', () => {
  run('npx tsc', path.join(ROOT, 'packages/shared'));
});

// 3. Build auth package
step('Build @stelatour/auth', () => {
  run('npx tsc', path.join(ROOT, 'packages/auth'));
});

// 4. Build PDF package
step('Build @stelatour/pdf', () => {
  run('npx tsc', path.join(ROOT, 'packages/pdf'));
});

// 5. Build reports package
step('Build @stelatour/reports', () => {
  run('npx tsc', path.join(ROOT, 'packages/reports'));
});

// 6. Build UI package
step('Build @stelatour/ui', () => {
  run('npx tsc', path.join(ROOT, 'packages/ui'));
});

// 7. Build API server
step('Build apps/api', () => {
  run('npx tsc', path.join(ROOT, 'apps/api'));
});

// 8. Build Web frontend
step('Build apps/web', () => {
  run('npx vite build', path.join(ROOT, 'apps/web'));
});

// 9. Build Desktop (optional - only if electron is available)
const desktopDist = path.join(ROOT, 'apps/desktop');
if (fs.existsSync(path.join(desktopDist, 'package.json'))) {
  step('Build apps/desktop', () => {
    run('npx tsc', desktopDist);
  });
}

console.log(color('32', '\n=== Build complete! ===\n'));
