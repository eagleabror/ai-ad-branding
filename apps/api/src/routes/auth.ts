import { loginSchema, phoneSchema, registerSchema, type UserDto } from '@app/shared';
import { Router } from 'express';
import { HttpError } from '../lib/errors.ts';
import { limiter } from '../lib/limits.ts';
import { burnPasswordCheck, hashPassword, verifyPassword } from '../lib/password.ts';
import { currentUser, type Sessions } from '../lib/session.ts';
import { User, type UserDoc } from '../models/index.ts';

const toDto = (user: UserDoc): UserDto => ({
  id: user.id,
  name: user.name,
  phone: user.phone,
  role: user.role,
});

const phoneKey = (body: unknown) => {
  const phone = phoneSchema.safeParse((body as { phone?: unknown } | undefined)?.phone);
  return phone.success ? phone.data : 'invalid';
};

export function authRoutes(sessions: Sessions) {
  const router = Router();

  router.post('/register', limiter(60, 10), async (req, res) => {
    const input = registerSchema.parse(req.body);
    const taken = () => new HttpError(409, 'phone_taken', 'Bu raqam allaqachon roʻyxatdan oʻtgan.');
    if (await User.exists({ phone: input.phone })) throw taken();
    const passwordHash = await hashPassword(input.password);
    const user = await User.create({ name: input.name, phone: input.phone, passwordHash }).catch(
      (err: { code?: number }) => {
        throw err.code === 11000 ? taken() : err;
      },
    );
    await sessions.start(res, user._id);
    res.status(201).json({ user: toDto(user) });
  });

  router.post('/login', limiter(15, 30), limiter(15, 10, phoneKey), async (req, res) => {
    const input = loginSchema.parse(req.body);
    const user = await User.findOne({ phone: input.phone }).select('+passwordHash');
    const valid = user
      ? await verifyPassword(input.password, user.passwordHash)
      : await burnPasswordCheck(input.password);
    if (!user || !valid) {
      throw new HttpError(401, 'bad_credentials', 'Telefon raqam yoki parol notoʻgʻri.');
    }
    if (user.status !== 'active') {
      throw new HttpError(403, 'blocked', 'Hisobingiz bloklangan.');
    }
    await sessions.start(res, user._id);
    res.json({ user: toDto(user) });
  });

  router.post('/logout', async (req, res) => {
    await sessions.end(req, res);
    res.status(204).end();
  });

  router.get('/me', sessions.requireUser(), (_req, res) => {
    res.json({ user: toDto(currentUser(res)) });
  });

  return router;
}
