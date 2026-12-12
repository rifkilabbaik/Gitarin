import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const direktoriIni = path.dirname(fileURLToPath(import.meta.url));
const akarRepo = path.resolve(direktoriIni, '../..');

function pluginCsp() {
  const kebijakan = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "media-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ');

  return {
    name: 'gitarin-csp',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '</head>',
        `  <meta http-equiv="Content-Security-Policy" content="${kebijakan}">\n  </head>`
      );
    }
  };
}

export function buatKonfigurasiVite({
  namaApp,
  namaPendek,
  deskripsi,
  warnaTema,
  versiCache = 'v1'
}) {
  const basis = process.env.VITE_BASE_PATH || '/';

  return defineConfig({
    base: basis,
    resolve: {
      alias: {
        '@shared': path.resolve(akarRepo, 'shared/src')
      }
    },
    plugins: [
      react(),
      pluginCsp(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'ikon-192.png', 'ikon-512.png'],
        manifest: {
          name: namaApp,
          short_name: namaPendek,
          description: deskripsi,
          lang: 'id',
          start_url: basis,
          scope: basis,
          display: 'standalone',
          orientation: 'portrait-primary',
          background_color: '#F6F5F1',
          theme_color: warnaTema,
          icons: [
            {
              src: 'ikon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: 'ikon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ]
        },
        workbox: {
          cacheId: `${namaPendek.toLowerCase()}-${versiCache}`,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2,mp3}']
        }
      })
    ],
    build: {
      outDir: 'dist',
      emptyOutDir: true
    }
  });
}
