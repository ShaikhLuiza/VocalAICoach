import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DEMO_USER } from '../../lib/life';
import { Logo } from '../common/Logo';
import { LogIn, Mail, Lock, KeyRound } from 'lucide-react';

export function AuthPage() {
  const { login, authError, navigateTo } = useApp();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const submit = (e) => { e.preventDefault(); if (login(email, pw)) navigateTo('dashboard'); };
  const fill = () => { setEmail(DEMO_USER.email); setPw(DEMO_USER.password); };

  return (
    <section className="auth-page">
      <div className="auth-art" aria-hidden="true">
        <div className="orb orb-a" /><div className="orb orb-b" /><div className="orb orb-c" />
        <div className="breathe-ring"><span>breathe</span></div>
        <p className="auth-quote">Small steps still count as progress.</p>
      </div>
      <form className="auth-card" onSubmit={submit}>
        <Logo size={34} />
        <h2>Log in</h2>
        <p className="muted small">Log in to open your dashboard, timeline, life tracker and voice coach.</p>
        <div className="cred-box">
          <div><KeyRound size={13} /> <strong>Demo account</strong></div>
          <div>ID: <code>{DEMO_USER.email}</code></div>
          <div>Password: <code>{DEMO_USER.password}</code></div>
          <button type="button" className="btn sm secondary" onClick={fill}>Fill these in</button>
        </div>
        <label className="field"><Mail size={15} /><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ID (email)" autoComplete="username" /></label>
        <label className="field"><Lock size={15} /><input type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="Password" autoComplete="current-password" /></label>
        {authError && <div className="auth-error" role="alert">{authError}</div>}
        <button type="submit" className="btn primary w-full"><LogIn size={14} /><span>Log in</span></button>
      </form>
    </section>
  );
}
