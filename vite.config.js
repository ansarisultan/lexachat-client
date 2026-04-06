import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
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
    base: './',
    root: clientRoot,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        manifest: {
          name: 'LexaChat AI',
          short_name: 'LexaChat',
          description: 'Developer-focused AI chat assistant built as part of FuncLexa.',
          theme_color: '#00E5FF',
          background_color: '#050B14',
          display: 'standalone',
          scope: './',
          start_url: './',
          icons: [
            {
              src: '/svg.png',
              sizes: '192x192',
              type: 'image/png'
            },
            {
              src: '/svg.png',
              sizes: '512x512',
              type: 'image/png'
            },
            {
              src: '/svg.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ]
        }
      })
    ],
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
