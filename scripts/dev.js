// =============================================================================
// StelaTour ERP - Development Script
// Starts API server + Vite dev server + optionally Electron concurrently
// =============================================================================

const { spawn } = require('child_process');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const color = (c, text) => `\x1b[${c}m${text}\x1b[0m`;

function runProcess(name, command, args, cwd, env = {}) {
  console.log(color('36', `[${name}]`), `Starting: ${command} ${args.join(' ')}`);
  const proc = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env, FORCE_COLOR: '1' },
    stdio: 'pipe',
    shell: true,
  });

  proc.stdout?.on('data', (data) => {
    process.stdout.write(color('36', `[${name}] `) + data.toString());
  });

  proc.stderr?.on('data', (data) => {
    process.stderr.write(color('31', `[${name}] `) + data.toString());
  });

  proc.on('close', (code) => {
    console.log(color('36', `[${name}]`), `Process exited with code ${code}`);
  });

  return proc;
}

console.log(color('32', '=== StelaTour ERP - Development Mode ===\n'));

const processes = [];

// Start API server
processes.push(
  runProcess('API', 'npx', ['nodemon', '--exec', 'ts-node', '-r', 'tsconfig-paths/register', '--transpile-only', 'src/server.ts'], path.join(ROOT, 'apps/api'), {
    PORT: '3000',
    NODE_ENV: 'development',
  })
);

// Start Vite dev server for web frontend
processes.push(
  runProcess('WEB', 'npx', ['vite', '--host'], path.join(ROOT, 'apps/web'))
);

// Optionally start Electron (pass --desktop flag)
if (process.argv.includes('--desktop')) {
  // Wait a bit for the servers to start
  setTimeout(() => {
    processes.push(
      runProcess('DESKTOP', 'npx', ['electron', '.'], path.join(ROOT, 'apps/desktop'), {
        NODE_ENV: 'development',
      })
    );
  }, 3000);
}

// Handle cleanup
function cleanup() {
  console.log(color('33', '\nShutting down all processes...'));
  processes.forEach((p) => {
    if (!p.killed) p.kill('SIGTERM');
  });
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);
