/**
 * `npm run dev`: starts the API server (auto-restarts on change) and the Vite
 * dev server together, and stops both when you press Ctrl+C.
 */
import { spawn } from 'node:child_process';

const children = [
  spawn(process.execPath, ['--watch', '--watch-path=server', '--watch-path=src/lib', '--watch-path=src/content', 'server/index.ts'], {
    stdio: 'inherit',
    env: { ...process.env, ENABLE_DEV_OUTBOX: process.env.ENABLE_DEV_OUTBOX ?? '1' },
  }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js', ...process.argv.slice(2)], { stdio: 'inherit' }),
];

const stop = () => {
  for (const child of children) if (!child.killed) child.kill();
};
for (const child of children) child.on('exit', (code) => {
  stop();
  process.exit(code ?? 0);
});
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
