import mongoose from 'mongoose';
import { createApp } from './app.ts';
import { loadConfig } from './config.ts';

const config = loadConfig();
await mongoose.connect(config.MONGODB_URI);
// Unique indekslar tayyor bo'lmasdan so'rov qabul qilinmaydi.
await Promise.all(Object.values(mongoose.models).map((m) => m.init()));

const server = createApp(config).listen(config.PORT, () => {
  console.log(`API tayyor: http://localhost:${config.PORT}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  });
}
