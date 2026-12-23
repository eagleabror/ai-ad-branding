/** Ro'yxatdan o'tgan foydalanuvchini admin qiladi: npm run create-admin -w @app/api -- 901234567 */
import { phoneSchema } from '@app/shared';
import mongoose from 'mongoose';
import { loadConfig } from './config.ts';
import { User } from './models/index.ts';

const phone = phoneSchema.parse(process.argv[2] ?? '');
await mongoose.connect(loadConfig().MONGODB_URI);
const user = await User.findOneAndUpdate({ phone }, { role: 'admin' });
await mongoose.disconnect();
if (!user) {
  console.error('Bunday foydalanuvchi yoʻq. Avval saytda roʻyxatdan oʻting.');
  process.exit(1);
}
console.log(`${user.name} endi admin.`);
