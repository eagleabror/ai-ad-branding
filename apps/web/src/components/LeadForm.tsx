import { phoneError, PLANS, type LeadInput, type PlanCode } from '@app/shared';
import { ArrowRight, X } from 'lucide-react';
import { useRef, useState, type FormEvent, type Ref } from 'react';
import { Link } from 'react-router';
import { api, ApiError } from '../lib/api.ts';
import { getAttribution } from '../lib/attribution.ts';
import { PhoneInput } from './PhoneInput.tsx';

interface Props {
  plan: PlanCode | null;
  onClearPlan: () => void;
  inputRef: Ref<HTMLInputElement>;
}

export function LeadForm({ plan, onClearPlan, inputRef }: Props) {
  const [phone, setPhone] = useState('');
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const honeypot = useRef<HTMLInputElement>(null);
  const error = (touched ? phoneError(phone) : null) ?? serverError;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setTouched(true);
    setServerError(null);
    if (phoneError(phone) || status === 'sending') return;
    setStatus('sending');
    try {
      const lead: LeadInput = {
        phone,
        plan,
        company: honeypot.current?.value,
        attribution: getAttribution(),
      };
      await api('POST', '/leads', lead);
      setStatus('done');
    } catch (err) {
      setServerError(err instanceof ApiError ? (err.fields.phone ?? err.message) : 'Xatolik yuz berdi.');
      setStatus('idle');
    }
  }

  if (status === 'done') {
    return (
      <div className="success" role="status">
        <b>Arizangiz qabul qilindi!</b>
        <p>Siz bilan tez orada bogʻlanamiz. Hozircha studiyada hisob ochib qoʻyishingiz mumkin.</p>
        <Link className="btn accent" to="/royxatdan-otish">Hisob ochish</Link>
      </div>
    );
  }
  return (
    <form className="lead-form" onSubmit={submit} noValidate>
      {plan && (
        <p className="chip">
          Tanlangan tarif: <b>{PLANS.find((p) => p.code === plan)?.name}</b>
          <button type="button" aria-label="Tarifni bekor qilish" onClick={onClearPlan}><X size={14} /></button>
        </p>
      )}
      <div className="row">
        <PhoneInput
          ref={inputRef}
          id="lead-phone"
          value={phone}
          onChange={(v) => { setPhone(v); setServerError(null); setTouched(v.length === 9); }}
          onBlur={() => phone && setTouched(true)}
          error={error}
        />
        <input ref={honeypot} className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button className="btn accent" aria-busy={status === 'sending'} disabled={status === 'sending'}>
          {status === 'sending' ? 'Yuborilmoqda…' : 'Ariza qoldirish'} <ArrowRight size={16} aria-hidden />
        </button>
      </div>
      <p id="lead-phone-error" className="error" role="alert">{error}</p>
      <p className="hint">Siz bilan bogʻlanib, avatar yaratish jarayonini tushuntiramiz.</p>
    </form>
  );
}
