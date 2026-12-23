import { PLANS, type PlanCode } from '@app/shared';
import { Captions, CalendarClock, Check, CirclePlus, Lightbulb, Mic, PenLine, ScanFace, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { BRAND } from '../brand.ts';
import { LeadForm } from '../components/LeadForm.tsx';
import { Logo } from '../components/Logo.tsx';
import { getAttribution } from '../lib/attribution.ts';
import { useAuth } from '../lib/auth.tsx';

const FEATURES = [
  [ScanFace, 'Raqamli avatar', '2–5 daqiqalik bitta videodan yuzingiz, mimikangiz va ovozingiz bilan gapiradigan avatar.'],
  [PenLine, 'AI ssenariy', 'Har bir video uchun kuchli kirish, asosiy fikr va aniq chaqiruv. Siz tasdiqlaysiz yoki tuzatasiz.'],
  [Lightbulb, 'Kontent strategiya', 'Biznesingiz va mijozlaringizga mos mavzular rejasi — nima haqida gapirishni oʻylashingiz shart emas.'],
  [CalendarClock, 'Rejalashtirish', 'Tayyor videolarni studiyada koʻrib, kelajak sanalarga joylaysiz.'],
  [Mic, 'Ovozli gʻoya', 'Gʻoyangizni ovozda ayting — studiya uni ssenariyga aylantiradi.'],
  [Captions, 'Reels va Shorts formatida', 'Vertikal format va subtitrlar bilan — Instagram, TikTok va YouTube’ga joylashga tayyor.'],
] as const;

export function Landing() {
  const { state } = useAuth();
  const [plan, setPlan] = useState<PlanCode | null>(null);
  const phoneInput = useRef<HTMLInputElement>(null);
  const formBox = useRef<HTMLDivElement>(null);
  const user = state.status === 'ready' ? state.user : null;
  useEffect(() => void getAttribution(), []);

  function choose(code: PlanCode) {
    setPlan(code);
    formBox.current?.scrollIntoView({ block: 'center' });
    phoneInput.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <header className="wrap topbar">
        <Logo />
        <Link className="btn small" to={user ? '/studiya' : '/kirish'}>{user ? 'Studiya' : 'Kirish'}</Link>
      </header>
      <main>
        <section className="hero wrap">
          <div className="hero-media" aria-hidden="true">
            <div className="hero-avatar"><span className="tag">AI AVATAR</span><ScanFace strokeWidth={1} /></div>
            <div className="hero-steps">
              <span className="tag solid">STUDIYADA</span>
              {['Avataringiz', 'Ssenariy', 'Tayyor video'].map((s) => <p key={s}><Check size={16} /> {s}</p>)}
            </div>
          </div>
          <h1>Shaxsiy brendingizni studiyaga bormasdan quring</h1>
          <p className="lead">Istalgan joydan, istalgan vaqtda kamera va studiyasiz oʻz avataringiz bilan video yarating.</p>
          <div ref={formBox}><LeadForm plan={plan} onClearPlan={() => setPlan(null)} inputRef={phoneInput} /></div>
        </section>

        <section className="wrap">
          <p className="eyebrow">Imkoniyatlar</p>
          <h2>Butun kontent jamoasi oʻrniga — bitta studiya</h2>
          <p className="muted">Strategiyadan tayyor videogacha. Siz faqat yoʻnalish berasiz va tasdiqlaysiz.</p>
          <div className="grid">
            {FEATURES.map(([Icon, title, text]) => (
              <article className="card" key={title}>
                <span className="icon"><Icon size={18} aria-hidden /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="wrap" id="tariflar">
          <div className="centered">
            <p className="eyebrow">Tariflar</p>
            <h2>Qancha video kerak boʻlsa, shuncha</h2>
          </div>
          <div className="grid plans">
            {PLANS.map((p) => (
              <article key={p.code}>
                <div className={`card plan ${p.popular ? 'popular' : ''}`}>
                  <h3>{p.name} {p.popular && <span className="badge"><Sparkles size={12} aria-hidden /> Koʻp tanlanadi</span>}</h3>
                  <p>{p.tagline}</p>
                  <p className="price"><b>${p.priceUsd}</b> / oy</p>
                  <button className="btn white" onClick={() => choose(p.code)}>{p.name} tarifini tanlash</button>
                </div>
                <p className="videos"><CirclePlus size={16} aria-hidden /> <b>{p.videos}</b> / oy</p>
                <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="wrap">© {new Date().getFullYear()} {BRAND.name}. Barcha huquqlar himoyalangan.</footer>
    </>
  );
}
