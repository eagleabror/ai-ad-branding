import type { UserDto } from '@app/shared';

const STEPS = [
  ['Avatar', 'Oʻz videongiz va roziligingiz asosida raqamli avatar yaratasiz.'],
  ['Ssenariy', 'Mavzuni yozasiz, AI ssenariy tayyorlaydi, siz tasdiqlaysiz.'],
  ['Video', 'Avataringiz gapirgan, subtitrli tayyor videoni yuklab olasiz.'],
] as const;

export function Studio({ user }: { user: UserDto }) {
  return (
    <>
      <h1>Salom, {user.name}!</h1>
      <p className="muted">Hisobingiz: +{user.phone}</p>
      <h2>Video qanday yaratiladi</h2>
      <div className="grid">
        {STEPS.map(([title, text], i) => (
          <article className="card" key={title}>
            <span className="icon">{i + 1}</span>
            <h3>{title}</h3>
            <p>{text}</p>
            <span className="tag">Tayyorlanmoqda</span>
          </article>
        ))}
      </div>
    </>
  );
}
