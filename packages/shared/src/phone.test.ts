import { describe, expect, it } from 'vitest';
import { formatLocal, localDigits, phoneError } from './phone.ts';
import { phoneSchema } from './schemas.ts';

describe('telefon raqami', () => {
  it('turli yozuvlarni bir xil shaklga keltiradi', () => {
    for (const v of ['901234567', '90 123 45 67', '+998 90 123-45-67', '998901234567']) {
      expect(phoneSchema.parse(v)).toBe('998901234567');
    }
  });
  it('notoʻgʻri raqamlarni rad etadi', () => {
    for (const v of ['', '90123', '121234567', '9989012345678', '79012345678', 'abc']) {
      expect(phoneSchema.safeParse(v).success, v).toBe(false);
    }
  });
  it('formatlaydi va tushunarli xato beradi', () => {
    expect(formatLocal(localDigits('+998901234567'))).toBe('90 123 45 67');
    expect(formatLocal('901')).toBe('90 1');
    expect(phoneError('')).toContain('kiriting');
    expect(phoneError('121234567')).toContain('Operator');
  });
});
