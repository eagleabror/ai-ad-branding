import { leadSchema } from '@app/shared';
import { Router } from 'express';
import { limiter } from '../lib/limits.ts';
import { Lead } from '../models/index.ts';

export function leadRoutes() {
  const router = Router();
  router.post('/', limiter(60, 10), async (req, res) => {
    const { company, ...lead } = leadSchema.parse(req.body);
    // Tuzoq maydon to'ldirilgan bo'lsa, botga bildirmasdan tashlab yuboramiz.
    if (!company) await Lead.create(lead);
    res.status(201).json({ ok: true });
  });
  return router;
}
