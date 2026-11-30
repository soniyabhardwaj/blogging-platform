/**
 * Starts the INK & SOUL server.
 *
 *   Development:  npm run dev    (Vite on :5173 proxies /api and /uploads here)
 *   Production:   npm run build && npm start
 */
import { createAppServer, servesFrontend } from './app.ts';
import { config } from './config.ts';

const server = createAppServer();

server.listen(config.port, config.host, () => {
  const mode = config.isProduction ? 'production' : 'development';
  console.log(`[server] INK & SOUL ${mode} server on http://${config.host}:${config.port}`);
  if (config.isProduction && !servesFrontend) console.warn('[server] dist/ not found: run "npm run build" first to serve the site.');
});

// Close cleanly on Ctrl+C so the database is released.
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
