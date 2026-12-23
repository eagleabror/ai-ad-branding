import { fileURLToPath } from 'node:url';
import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// "cloudflare" rejimida API ham Worker sifatida yig'iladi; oddiy rejimda alohida Node serveri ishlaydi.
export default defineConfig(({ mode }) => ({
  resolve: {
    // MongoDB drayveri npm'dagi paketni so'raydi; bundler uni Node'ning ichki moduli deb adashtiradi.
    alias: { 'punycode/': fileURLToPath(import.meta.resolve('punycode/punycode.js')) },
  },
  plugins: [react(), mode === 'cloudflare' && cloudflare()],
  server: {
    port: 5173,
    strictPort: true,
    ...(mode !== 'cloudflare' && { proxy: { '/api': 'http://127.0.0.1:4000' } }),
  },
}));
