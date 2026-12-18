import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'disable-hmr-websocket-when-hmr-false',
      apply: 'serve',
      transform(code, id) {
        if (id.includes('vite/dist/client/client.mjs')) {
          return code
            .replaceAll('await wsTransport.connect(handlers);', 'return;')
            .replaceAll('wsTransport.send(data);', 'return;')
            .replaceAll('await wsTransport.disconnect();', 'return;')
            .replaceAll('throw new Error("send was called before connect");', 'return;')
            .replaceAll('throw new Error("invoke was called before connect");', 'return undefined;');
        }
      },
    },
    {
      name: 'strip-aistudio-screenshots',
      closeBundle() {
        const leftoverDir = path.resolve(__dirname, 'dist', 'assets', 'aistudio');
        if (fs.existsSync(leftoverDir)) {
          fs.rmSync(leftoverDir, { recursive: true, force: true });
        }
      },
    },
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'apple-touch-icon.png', 'pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        id: '/',
        name: 'KFC — Crispy Kitchen & Express Delivery',
        short_name: 'KFC',
        description: 'KFC Crispy Kitchens, Drive-Thru Hubs & Daily Food Commerce Rewards.',
        theme_color: '#E4002B',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        globIgnores: ['**/assets/aistudio/**'],
        navigateFallbackDenylist: [/^\/api\//],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  optimizeDeps: {
    include: ['react', 'react-dom', 'lucide-react', 'canvas-confetti'],
  },
  build: {
    target: 'es2020',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          icons: ['lucide-react'],
        },
      },
    },
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
  },
});
