import { z } from 'zod';
import { localDigits, phoneError } from './phone.ts';
import { PLAN_CODES } from './plans.ts';

/** Har qanday yozuvdagi raqamni 998XXXXXXXXX ko'rinishiga keltiradi. */
export const phoneSchema = z
  .string()
  .max(32)
  .transform((value, ctx) => {
    const all = value.replace(/\D/g, '');
    const digits = localDigits(value);
    const error =
      all.length > 9 && all !== `998${digits}` ? 'Raqam notoʻgʻri.' : phoneError(digits);
    if (error) {
      ctx.addIssue({ code: 'custom', message: error });
      return z.NEVER;
    }
    return `998${digits}`;
  });

const optionalText = (max: number) => z.string().trim().max(max).optional();

export const leadSchema = z.object({
  phone: phoneSchema,
  plan: z.enum(PLAN_CODES).nullish(),
  /** Botlar uchun tuzoq: odam bu maydonni ko'rmaydi. */
  company: z.string().max(500).optional(),
  attribution: z
    .object({
      visitorId: optionalText(64),
      landingUrl: optionalText(2000),
      referrer: optionalText(2000),
      utmSource: optionalText(200),
      utmMedium: optionalText(200),
      utmCampaign: optionalText(200),
      utmContent: optionalText(200),
      utmTerm: optionalText(200),
    })
    .optional(),
});
export type LeadInput = z.input<typeof leadSchema>;

export const PASSWORD_MIN = 8;

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Ismingizni kiriting.').max(80, 'Ism juda uzun.'),
  phone: phoneSchema,
  password: z
    .string()
    .min(PASSWORD_MIN, `Parol kamida ${PASSWORD_MIN} ta belgidan iborat boʻlsin.`)
    .max(128, 'Parol juda uzun.'),
});

export const loginSchema = z.object({
  phone: phoneSchema,
  password: z.string().min(1, 'Parolni kiriting.').max(128, 'Parol juda uzun.'),
});

export const LEAD_STATUSES = ['new', 'contacted', 'won', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const leadStatusSchema = z.object({ status: z.enum(LEAD_STATUSES) });

export type Role = 'user' | 'admin';
export interface UserDto {
  id: string;
  name: string;
  phone: string;
  role: Role;
}
export interface LeadDto {
  id: string;
  phone: string;
  plan: string | null;
  status: LeadStatus;
  source: string | null;
  createdAt: string;
}
export interface ApiErrorBody {
  error: { code: string; message: string; fields?: Record<string, string> };
}
