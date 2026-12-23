import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

// OWASP tavsiya qilgan juftlik; 16 MB xotira ishlatadi (Workers chegarasi 128 MB).
const N = 2 ** 14;
const R = 8;
const P = 5;
const KEY_LENGTH = 32;

function derive(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const options = { N, r: R, p: P, maxmem: 256 * N * R };
    scrypt(password.normalize('NFKC'), salt, KEY_LENGTH, options, (err, key) =>
      err ? reject(err) : resolve(key),
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt);
  return `${salt.toString('base64url')}.${key.toString('base64url')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [salt, key] = stored.split('.').map((part) => Buffer.from(part, 'base64url'));
  if (!salt || key?.length !== KEY_LENGTH) return false;
  return timingSafeEqual(await derive(password, salt), key);
}

let dummyHash: Promise<string> | undefined;
/** Foydalanuvchi topilmaganda ham bir xil vaqt sarflaydi. */
export async function burnPasswordCheck(password: string): Promise<void> {
  dummyHash ??= hashPassword(randomBytes(16).toString('hex'));
  await verifyPassword(password, await dummyHash);
}
