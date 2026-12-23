import { handleAsNodeRequest } from 'cloudflare:node';
import { DurableObject } from 'cloudflare:workers';
import mongoose from 'mongoose';
import { createApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';

interface Env {
  API: DurableObjectNamespace<Api>;
  MONGODB_URI?: string;
  WEB_ORIGINS: string;
}
const PORT = 4000;

const unavailable = () =>
  Response.json(
    { error: { code: 'unavailable', message: 'Xizmat vaqtincha ishlamayapti. Keyinroq urinib koʻring.' } },
    { status: 503, headers: { 'cache-control': 'no-store' } },
  );

/**
 * Express ilovasi Durable Object ichida ishlaydi: Workers so'rovlar orasida TCP ulanishni
 * saqlamaydi, Durable Object esa MongoDB ulanishini va so'rov cheklovlarini saqlab turadi.
 */
export class Api extends DurableObject<Env> {
  private ready: Promise<void> | undefined;
  private listening = false;

  private async start() {
    const config = loadConfig({
      NODE_ENV: 'production',
      MONGODB_URI: this.env.MONGODB_URI,
      WEB_ORIGINS: this.env.WEB_ORIGINS,
      TRUST_PROXY: '1',
    });
    await mongoose.connect(config.MONGODB_URI, { maxPoolSize: 10, serverSelectionTimeoutMS: 8000 });
    await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
    if (!this.listening) {
      createApp(config).listen(PORT);
      this.listening = true;
    }
  }

  override async fetch(request: Request): Promise<Response> {
    this.ready ??= this.start();
    try {
      await this.ready;
    } catch (err) {
      this.ready = undefined;
      // Xabar matnida ulanish satri bo'lishi mumkin, shuning uchun faqat turini yozamiz.
      console.error('API ishga tushmadi:', err instanceof Error ? err.name : 'nomaʼlum xato');
      return unavailable();
    }
    return handleAsNodeRequest(PORT, request);
  }
}

export default {
  async fetch(request, env) {
    if (!env.MONGODB_URI) return unavailable();
    const headers = new Headers(request.headers);
    // Mijoz yuborgan qiymatga ishonmaymiz: IP manzilni Cloudflare beradi.
    headers.set('x-forwarded-for', request.headers.get('cf-connecting-ip') ?? '0.0.0.0');
    headers.set('x-forwarded-proto', 'https');
    return env.API.getByName('main').fetch(new Request(request, { headers }));
  },
} satisfies ExportedHandler<Env>;
