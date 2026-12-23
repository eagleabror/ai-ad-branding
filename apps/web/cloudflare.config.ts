import { bindings, defineConfig, exports } from 'cf/config';
import * as entrypoint from '../api/worker/index.ts' with { type: 'cf-worker' };

const name = 'ai-ad-branding';

// MONGODB_URI maxfiy qiymat: bu yerga yozilmaydi, Cloudflare'da Secret sifatida saqlanadi.
export default defineConfig({
  worker: {
    name,
    entrypoint,
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: true,
    previewUrls: false,
    observability: { enabled: true },
    assets: { notFoundHandling: 'single-page-application', runWorkerFirst: ['/api/*'] },
    env: {
      API: bindings.durableObject({ worker: name, exportName: 'Api' }),
      MONGODB_URI: bindings.secret(),
      WEB_ORIGINS: bindings.text(process.env.WEB_ORIGINS ?? 'https://ai-ad-branding.eagleabror.workers.dev'),
    },
    exports: { Api: exports.durableObject({ storage: 'sqlite' }) },
  },
});
