import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// Backend (llama-server hoặc mock) mặc định ở cổng 8080.
const BACKEND = process.env.BACKEND_URL || 'http://localhost:8080';

export default defineConfig({
  server: {
    proxy: {
      '/v1': BACKEND,
      '/health': BACKEND,
    },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      // Lưu toàn bộ giao diện vào cache để mở được khi không có mạng.
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,webmanifest}'],
        navigateFallbackDenylist: [/^\/v1\//, /^\/health/],
      },
      manifest: {
        name: 'Trợ lý học tập AI offline',
        short_name: 'AI Offline',
        description: 'Gia sư AI chạy hoàn toàn offline',
        lang: 'vi',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        display: 'standalone',
        icons: [
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' },
        ],
      },
    }),
  ],
});
