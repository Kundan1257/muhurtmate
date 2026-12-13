import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode, command }) => {
    const env = loadEnv(mode, '.', '');
    return {
      envPrefix: 'VITE_APP_',
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [
        react(),
        VitePWA({
          registerType: 'autoUpdate',
          manifest: {
            name: 'MuhurtMate - Daily Panchang & Muhurat',
            short_name: 'MuhurtMate',
            theme_color: '#450a0a',
            background_color: '#450a0a',
            display: 'standalone',
            icons: [
              {
                src: '/icon-192.png',
                sizes: '192x192',
                type: 'image/png',
              },
              {
                src: '/icon-512.png',
                sizes: '512x512',
                type: 'image/png',
              },
            ],
          },
        }),
      ],
      define: {
        'import.meta.env.VITE_GEMINI_API_KEY': command === 'serve'
          ? JSON.stringify(env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY || '')
          : 'undefined'
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
