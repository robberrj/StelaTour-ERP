// =============================================================================
// StelaTour ERP - Seed Script
// Runs the database seed from packages/database
// =============================================================================

const { execSync } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

console.log('\x1b[33m=== StelaTour ERP - Database Seed ===\n\x1b[0m');

// First generate Prisma client
console.log('[Seed] Generating Prisma client...');
try {
  execSync('npx prisma generate', {
    cwd: path.join(ROOT, 'packages/database'),
    stdio: 'inherit',
  });
} catch (err) {
  console.error('\x1b[31m[Seed] Failed to generate Prisma client\x1b[0m');
  process.exit(1);
}

// Run migration (push schema to database)
console.log('\n[Seed] Pushing schema to database...');
try {
  execSync('npx prisma db push --accept-data-loss', {
    cwd: path.join(ROOT, 'packages/database'),
    stdio: 'inherit',
  });
} catch (err) {
  console.error('\x1b[31m[Seed] Failed to push schema\x1b[0m');
  process.exit(1);
}

// Run seed
console.log('\n[Seed] Running seed script...');
try {
  execSync('npx ts-node --transpile-only seed.ts', {
    cwd: path.join(ROOT, 'packages/database'),
    stdio: 'inherit',
  });
} catch (err) {
  console.error('\x1b[31m[Seed] Failed to run seed\x1b[0m');
  process.exit(1);
}

console.log('\x1b[32m\n=== Seed complete! ===\x1b[0m\n');
console.log('Default credentials:');
console.log('  Username: admin');
console.log('  Password: admin123');
console.log('');
