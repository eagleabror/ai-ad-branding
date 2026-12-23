import type { LeadInput } from '@app/shared';

type Attribution = NonNullable<LeadInput['attribution']>;
const KEY = 'attribution_v1';
const UTM = {
  utm_source: 'utmSource',
  utm_medium: 'utmMedium',
  utm_campaign: 'utmCampaign',
  utm_content: 'utmContent',
  utm_term: 'utmTerm',
} as const;

/** Ariza qaysi reklamadan kelganini eslab qoladi; yangi UTM eskisini almashtiradi. */
export function getAttribution(): Attribution {
  let saved: Attribution | null = null;
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Attribution | null;
  } catch {
    // Xotira yopiq yoki buzilgan: yangidan boshlaymiz.
  }
  const params = new URLSearchParams(location.search);
  const hasUtm = Object.keys(UTM).some((key) => params.get(key));
  if (saved && !hasUtm) return saved;

  const next: Attribution = {
    visitorId: saved?.visitorId ?? Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join(''),
    landingUrl: location.href.slice(0, 2000),
    referrer: document.referrer.slice(0, 2000),
  };
  for (const [param, field] of Object.entries(UTM)) {
    const value = params.get(param);
    if (value) next[field] = value.slice(0, 200);
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Saqlab bo'lmasa ham ariza yuboriladi.
  }
  return next;
}
