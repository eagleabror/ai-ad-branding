import { rateLimit } from 'express-rate-limit';

/** Xotirada sanaydi: bir nechta server nusxasi bo'lsa, umumiy omborga (Redis) o'tkazish kerak. */
export const limiter = (windowMinutes: number, limit: number, key?: (body: unknown) => string) =>
  rateLimit({
    windowMs: windowMinutes * 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    ...(key && { keyGenerator: (req) => key(req.body) }),
    message: {
      error: { code: 'rate_limited', message: 'Urinishlar koʻpayib ketdi. Keyinroq qayta urinib koʻring.' },
    },
  });
