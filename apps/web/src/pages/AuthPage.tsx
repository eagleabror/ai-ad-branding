import { loginSchema, registerSchema, type UserDto } from '@app/shared';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Logo } from '../components/Logo.tsx';
import { PhoneInput } from '../components/PhoneInput.tsx';
import { api, ApiError } from '../lib/api.ts';
import { useAuth } from '../lib/auth.tsx';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  const { state, setUser } = useAuth();
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/studiya';
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const edit = (field: string, set: (value: string) => void) => (value: string) => {
    set(value);
    setErrors(({ [field]: _fixed, form: _form, ...rest }) => rest);
  };

  if (state.status === 'ready' && state.user) return <Navigate to={from} replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const input = { name, phone, password };
    const check = (register ? registerSchema : loginSchema).safeParse(input);
    if (!check.success) {
      const found: Record<string, string> = {};
      for (const issue of check.error.issues) found[String(issue.path[0])] ??= issue.message;
      return setErrors(found);
    }
    setBusy(true);
    setErrors({});
    try {
      const { user } = await api<{ user: UserDto }>('POST', `/auth/${mode}`, input);
      setUser(user);
    } catch (err) {
      const failure = err instanceof ApiError ? err : new ApiError(0, 'Xatolik yuz berdi.');
      setErrors(Object.keys(failure.fields).length ? failure.fields : { form: failure.message });
      setBusy(false);
    }
  }

  return (
    <main className="auth">
      <Logo />
      <form className="card" onSubmit={submit} noValidate>
        <h1>{register ? 'Hisob ochish' : 'Studiyaga kirish'}</h1>
        {register && (
          <label>
            Ism
            <input className="input" autoComplete="name" value={name} aria-invalid={!!errors.name} onChange={(e) => edit('name', setName)(e.target.value)} />
            <span className="error" role="alert">{errors.name}</span>
          </label>
        )}
        <div className="group">
          <label htmlFor="phone">Telefon raqam</label>
          <PhoneInput id="phone" value={phone} onChange={edit('phone', setPhone)} error={errors.phone} />
          <span id="phone-error" className="error" role="alert">{errors.phone}</span>
        </div>
        <label>
          Parol
          <input className="input" type="password" autoComplete={register ? 'new-password' : 'current-password'} value={password} aria-invalid={!!errors.password} onChange={(e) => edit('password', setPassword)(e.target.value)} />
          <span className="error" role="alert">{errors.password}</span>
        </label>
        <p className="error" role="alert">{errors.form}</p>
        <button className="btn accent" disabled={busy}>{busy ? 'Kutilmoqda…' : register ? 'Hisob ochish' : 'Kirish'}</button>
        <p className="muted">
          {register ? 'Hisobingiz bormi? ' : 'Hisobingiz yoʻqmi? '}
          <Link to={register ? '/kirish' : '/royxatdan-otish'}>{register ? 'Kirish' : 'Hisob ochish'}</Link>
        </p>
      </form>
    </main>
  );
}
