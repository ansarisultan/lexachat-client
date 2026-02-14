import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const clientRoot = resolve(__dirname);

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, clientRoot, '');
  const proxyTarget = env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:5000';
  const preferredPort = Number(env.VITE_DEV_PORT || 5173);

  return {
    root: clientRoot,
    plugins: [react()],
    server: {
      host: true,
      port: Number.isNaN(preferredPort) ? 5173 : preferredPort,
      strictPort: true,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
          secure: false
        }
      }
    }
  };
});
