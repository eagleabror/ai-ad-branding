/** O'zbekiston mobil operator kodlari. */
export const OPERATOR_CODES = [
  '20', '33', '50', '55', '77', '88', '90', '91', '93', '94', '95', '97', '98', '99',
] as const;

/** Kiritilgan matndan 998 siz, ko'pi bilan 9 ta raqam qoldiradi. */
export function localDigits(input: string): string {
  const digits = input.replace(/\D/g, '');
  const local = digits.startsWith('998') && digits.length > 9 ? digits.slice(3) : digits;
  return local.slice(0, 9);
}

export function formatLocal(digits: string): string {
  return [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7, 9)]
    .filter(Boolean)
    .join(' ');
}

/** Xato matnini yoki raqam to'g'ri bo'lsa null qaytaradi. */
export function phoneError(digits: string): string | null {
  if (digits.length === 0) return 'Telefon raqamingizni kiriting.';
  if (digits.length < 9) return 'Raqam toʻliq emas: +998 dan keyin 9 ta raqam boʻlishi kerak.';
  if (!(OPERATOR_CODES as readonly string[]).includes(digits.slice(0, 2))) {
    return 'Operator kodi notoʻgʻri. Masalan: 90, 91, 93, 94, 97, 99, 33, 88.';
  }
  return null;
}
