import type { UserDto } from '@app/shared';
import { Inbox, LayoutDashboard, LogOut } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router';
import { api } from '../lib/api.ts';
import { useAuth } from '../lib/auth.tsx';
import { Logo } from './Logo.tsx';

export function Shell({ user, children }: { user: UserDto; children: ReactNode }) {
  const { setUser } = useAuth();
  const [error, setError] = useState('');
  async function logout() {
    try {
      await api('POST', '/auth/logout');
      setUser(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }
  return (
    <div className="shell">
      <aside>
        <Logo />
        <nav>
          <NavLink to="/studiya"><LayoutDashboard size={18} aria-hidden /> Studiya</NavLink>
          {user.role === 'admin' && <NavLink to="/admin"><Inbox size={18} aria-hidden /> Arizalar</NavLink>}
        </nav>
        <button className="link" onClick={logout}><LogOut size={18} aria-hidden /> Chiqish</button>
      </aside>
      <main>
        <p className="error" role="alert">{error}</p>
        {children}
      </main>
    </div>
  );
}
