import { defineConfig } from 'vite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const htmlPages = [
  'index.html',
  'dashboard.html',
  'teacher-dashboard.html',
  'admin-dashboard.html',
  'platform-dashboard.html',
  'join-class.html',
  'auth/forgot-password.html',
  'auth/login.html',
  'auth/register.html',
  'auth/set-new-password.html'
];

const input = Object.fromEntries(
  htmlPages.map((page) => [page.replace(/\.html$/, ''), resolve(root, page)])
);

export default defineConfig({
  root,
  server: {
    host: '127.0.0.1',
    port: 5501,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: false
      }
    }
  },
  build: {
    rollupOptions: {
      input
    }
  }
});
