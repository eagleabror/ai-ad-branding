import { createHash, randomBytes } from 'node:crypto';
import type { Role } from '@app/shared';
import type { CookieOptions, Request, RequestHandler, Response } from 'express';
import type { Types } from 'mongoose';
import type { Config } from '../config.ts';
import { Session, User, type UserDoc } from '../models/index.ts';
import { HttpError } from './errors.ts';

const TTL_MS = 30 * 24 * 60 * 60 * 1000;

declare module 'express-serve-static-core' {
  interface Locals {
    user?: UserDoc;
  }
}

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export function createSessions(config: Config) {
  const secure = config.NODE_ENV === 'production';
  const name = secure ? '__Host-sid' : 'sid';
  const cookie: CookieOptions = { httpOnly: true, secure, sameSite: 'lax', path: '/' };

  function readToken(req: Request): string | null {
    for (const part of req.headers.cookie?.split(';') ?? []) {
      const [key, value] = part.trim().split('=');
      if (key === name && value) return value;
    }
    return null;
  }

  async function start(res: Response, userId: Types.ObjectId) {
    const token = randomBytes(32).toString('base64url');
    await Session.create({
      tokenHash: hash(token),
      userId,
      expiresAt: new Date(Date.now() + TTL_MS),
    });
    res.cookie(name, token, { ...cookie, maxAge: TTL_MS });
  }

  async function end(req: Request, res: Response) {
    const token = readToken(req);
    if (token) await Session.deleteOne({ tokenHash: hash(token) });
    res.clearCookie(name, cookie);
  }

  /** Berilgan rol bo'lsa, faqat o'sha rolga ruxsat beradi. */
  function requireUser(role?: Role): RequestHandler {
    return async (req, res, next) => {
      const token = readToken(req);
      const session =
        token &&
        (await Session.findOne({ tokenHash: hash(token), expiresAt: { $gt: new Date() } }));
      const user = session && (await User.findOne({ _id: session.userId, status: 'active' }));
      if (!user) throw new HttpError(401, 'unauthenticated', 'Avval tizimga kiring.');
      if (role && user.role !== role) {
        throw new HttpError(403, 'forbidden', 'Bu boʻlimga ruxsatingiz yoʻq.');
      }
      res.locals.user = user;
      next();
    };
  }

  return { start, end, requireUser };
}
export type Sessions = ReturnType<typeof createSessions>;

export function currentUser(res: Response): UserDoc {
  if (!res.locals.user) throw new Error('requireUser ulanmagan');
  return res.locals.user;
}
