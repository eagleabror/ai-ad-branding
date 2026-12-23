import '@fontsource-variable/geist/index.css';
import './styles.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Route, Routes } from 'react-router';
import { z } from 'zod';
import { Shell } from './components/Shell.tsx';
import { AuthProvider, Protected } from './lib/auth.tsx';
import { AdminLeads } from './pages/AdminLeads.tsx';
import { AuthPage } from './pages/AuthPage.tsx';
import { Landing } from './pages/Landing.tsx';
import { Studio } from './pages/Studio.tsx';

// Sayt CSP qoidasi eval'ni taqiqlaydi, zod uni tekshirib ham ko'rmasin.
z.config({ jitless: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/kirish" element={<AuthPage key="login" mode="login" />} />
          <Route path="/royxatdan-otish" element={<AuthPage key="register" mode="register" />} />
          <Route path="/studiya" element={<Protected>{(user) => <Shell user={user}><Studio user={user} /></Shell>}</Protected>} />
          <Route path="/admin" element={<Protected role="admin">{(user) => <Shell user={user}><AdminLeads /></Shell>}</Protected>} />
          <Route path="*" element={<div className="center"><h1>Sahifa topilmadi</h1><Link className="btn" to="/">Bosh sahifa</Link></div>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);
