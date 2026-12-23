import type { ApiErrorBody } from '@app/shared';
import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) return next(err);
  const send = (status: number, error: ApiErrorBody['error']) => res.status(status).json({ error });

  if (err instanceof HttpError) return send(err.status, { code: err.code, message: err.message });
  if (err instanceof ZodError) {
    const fields: Record<string, string> = {};
    for (const issue of err.issues) fields[issue.path.join('.')] ??= issue.message;
    return send(400, { code: 'validation', message: 'Maʼlumotlarni tekshiring.', fields });
  }
  // body-parser xatolari: buzuq JSON yoki juda katta so'rov
  const status = (err as { status?: unknown }).status;
  if (typeof status === 'number' && status >= 400 && status < 500) {
    return send(status, { code: 'bad_request', message: 'Soʻrov notoʻgʻri.' });
  }
  console.error(err);
  return send(500, { code: 'internal', message: 'Xatolik yuz berdi. Keyinroq urinib koʻring.' });
};
