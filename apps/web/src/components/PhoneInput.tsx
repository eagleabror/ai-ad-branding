import { formatLocal, localDigits } from '@app/shared';
import type { Ref } from 'react';

interface Props {
  id: string;
  value: string;
  onChange: (digits: string) => void;
  error?: string | null;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
}

export function PhoneInput({ id, value, onChange, error, onBlur, ref }: Props) {
  return (
    <div className={`field ${error ? 'invalid' : ''}`}>
      <span aria-hidden="true">+998</span>
      <input
        ref={ref}
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="90 123 45 67"
        aria-label="Telefon raqam"
        aria-invalid={!!error}
        aria-describedby={`${id}-error`}
        value={formatLocal(value)}
        onChange={(e) => onChange(localDigits(e.target.value))}
        onBlur={onBlur}
      />
    </div>
  );
}
