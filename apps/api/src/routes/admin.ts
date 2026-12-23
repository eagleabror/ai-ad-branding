import { LEAD_STATUSES, leadStatusSchema, type LeadDto } from '@app/shared';
import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../lib/errors.ts';
import { currentUser, type Sessions } from '../lib/session.ts';
import { AuditLog, Lead, type LeadDoc } from '../models/index.ts';

const objectId = z.string().regex(/^[0-9a-f]{24}$/);
const listQuery = z.object({
  status: z.enum(LEAD_STATUSES).optional(),
  before: objectId.optional(),
});
const PAGE_SIZE = 50;

const toDto = (lead: LeadDoc): LeadDto => ({
  id: lead.id,
  phone: lead.phone,
  plan: lead.plan ?? null,
  status: lead.status,
  source: lead.attribution?.utmSource ?? null,
  createdAt: lead.createdAt.toISOString(),
});

export function adminRoutes(sessions: Sessions) {
  const router = Router();
  router.use(sessions.requireUser('admin'));

  router.get('/leads', async (req, res) => {
    const { status, before } = listQuery.parse(req.query);
    const leads = await Lead.find({
      ...(status && { status }),
      ...(before && { _id: { $lt: before } }),
    })
      .sort({ _id: -1 })
      .limit(PAGE_SIZE + 1);
    const page = leads.slice(0, PAGE_SIZE);
    res.json({
      leads: page.map(toDto),
      next: leads.length > PAGE_SIZE ? page.at(-1)!.id : null,
    });
  });

  router.patch('/leads/:id', async (req, res) => {
    const id = objectId.parse(req.params.id);
    const { status } = leadStatusSchema.parse(req.body);
    const before = await Lead.findByIdAndUpdate(id, { status }, { returnDocument: 'before' });
    if (!before) throw new HttpError(404, 'not_found', 'Ariza topilmadi.');
    if (before.status !== status) {
      await AuditLog.create({
        actorId: currentUser(res)._id,
        action: 'lead.status',
        targetId: before._id,
        details: { from: before.status, to: status },
      });
    }
    res.json({ lead: { ...toDto(before), status } });
  });

  return router;
}
