import type { Role, UserDto } from '@app/shared';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { api, ApiError } from './api.ts';

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; user: UserDto | null };
interface Auth {
  state: State;
  setUser: (user: UserDto | null) => void;
  reload: () => void;
}
const Context = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const setUser = useCallback((user: UserDto | null) => setState({ status: 'ready', user }), []);
  const reload = useCallback(() => {
    setState({ status: 'loading' });
    api<{ user: UserDto }>('GET', '/auth/me').then(
      ({ user }) => setUser(user),
      (err) => (err instanceof ApiError && err.status === 401 ? setUser(null) : setState({ status: 'error' })),
    );
  }, [setUser]);
  useEffect(reload, [reload]);
  const value = useMemo(() => ({ state, setUser, reload }), [state, setUser, reload]);
  return <Context value={value}>{children}</Context>;
}

export function useAuth(): Auth {
  const auth = useContext(Context);
  if (!auth) throw new Error('AuthProvider topilmadi');
  return auth;
}

/** Interfeys qulayligi uchun; haqiqiy ruxsat tekshiruvi serverda. */
export function Protected({ role, children }: { role?: Role; children: (user: UserDto) => ReactNode }) {
  const { state, reload } = useAuth();
  const { pathname } = useLocation();
  if (state.status === 'loading') return <p className="center muted" role="status">Yuklanmoqda…</p>;
  if (state.status === 'error') {
    return (
      <div className="center" role="alert">
        <p>Serverga ulanib boʻlmadi.</p>
        <button className="btn" onClick={reload}>Qayta urinish</button>
      </div>
    );
  }
  if (!state.user) return <Navigate to="/kirish" replace state={{ from: pathname }} />;
  if (role && state.user.role !== role) return <Navigate to="/studiya" replace />;
  return children(state.user);
}
