export const PLAN_CODES = ['start', 'pro', 'biznes'] as const;
export type PlanCode = (typeof PLAN_CODES)[number];

export interface Plan {
  code: PlanCode;
  name: string;
  tagline: string;
  priceUsd: number;
  videos: string;
  features: string[];
  popular?: boolean;
}

/** Narx va hajmlar namuna saytdan olingan; ishga tushirishdan oldin tasdiqlanadi. */
export const PLANS: readonly Plan[] = [
  {
    code: 'start',
    name: 'Start',
    tagline: 'Boshlash uchun, hammasi ichida',
    priceUsd: 99,
    videos: '7 ta video',
    features: ['1080p sifat', 'Shaxsiy avatar', 'AI ssenariy', 'Kontent kalendar'],
  },
  {
    code: 'pro',
    name: 'Pro',
    tagline: 'Doimiy faollik uchun',
    priceUsd: 199,
    videos: '20 ta video',
    features: ['Start’dagi hammasi', '2K format'],
    popular: true,
  },
  {
    code: 'biznes',
    name: 'Biznes',
    tagline: 'Katta hajmdagi kontent uchun',
    priceUsd: 499,
    videos: '60 tagacha video',
    features: ['Pro’dagi hammasi', 'Ssenariyni jamoamiz yozadi'],
  },
];
