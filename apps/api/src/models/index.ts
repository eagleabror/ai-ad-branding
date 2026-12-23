import { LEAD_STATUSES, PLAN_CODES } from '@app/shared';
import { Schema, model, type InferSchemaType, type HydratedDocument } from 'mongoose';

const userSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user', required: true },
    status: { type: String, enum: ['active', 'blocked'], default: 'active', required: true },
  },
  { timestamps: true },
);
export type UserDoc = HydratedDocument<InferSchemaType<typeof userSchema>>;
export const User = model('User', userSchema);

const sessionSchema = new Schema(
  {
    /** Cookie'dagi tokenning SHA-256 xeshi; tokenning o'zi saqlanmaydi. */
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: true },
);
export const Session = model('Session', sessionSchema);

const leadSchema = new Schema(
  {
    phone: { type: String, required: true, index: true },
    plan: { type: String, enum: [...PLAN_CODES, null], default: null },
    status: { type: String, enum: LEAD_STATUSES, default: 'new', required: true },
    attribution: {
      visitorId: String,
      landingUrl: String,
      referrer: String,
      utmSource: String,
      utmMedium: String,
      utmCampaign: String,
      utmContent: String,
      utmTerm: String,
    },
  },
  { timestamps: true },
);
leadSchema.index({ status: 1, _id: -1 });
export type LeadDoc = HydratedDocument<InferSchemaType<typeof leadSchema>>;
export const Lead = model('Lead', leadSchema);

const auditSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    details: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
export const AuditLog = model('AuditLog', auditSchema);
