import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Listen on IPv4 loopback. Vite's default "localhost" can bind to IPv6 (::1)
  // only on Windows, so http://127.0.0.1:5173 (and some browsers) can't connect.
  // 127.0.0.1 works for both http://localhost:5173 and http://127.0.0.1:5173.
  server: {
    host: '127.0.0.1',
    port: 5173,
    // The API runs on its own port in development; Vite forwards to it so the
    // browser only ever talks to one origin (and cookies just work).
    // changeOrigin: false keeps the browser's Host header, which the server's
    // CSRF check compares with the Origin header.
    proxy: {
      '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false },
      '/uploads': { target: 'http://127.0.0.1:8787', changeOrigin: false },
    },
  },
  preview: { host: '127.0.0.1', port: 4173 },
  build: {
    // The two largest chunks are the framework bundle (React, Router, Query,
    // Radix) and the editor (TipTap + ProseMirror), which is lazy-loaded on
    // /write only. Both are expected, so warn only above 600 kB.
    chunkSizeWarningLimit: 600,
  },
});
