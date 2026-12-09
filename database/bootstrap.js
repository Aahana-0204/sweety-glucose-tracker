const path = require('node:path');
const { spawnSync } = require('node:child_process');

// A single pre-deploy entry point avoids provider-specific shell parsing.
for (const script of ['create-database.js', 'setup.js', 'seed.js']) {
  const result = spawnSync(process.execPath, [path.join(__dirname, script)], {
    stdio: 'inherit',
    env: process.env,
  });
  if (result.status !== 0) {
    console.error(`Hosting bootstrap stopped at ${script}.`);
    process.exit(result.status || 1);
  }
}
