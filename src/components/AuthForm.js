'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function AuthForm() {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch(register ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not sign in.');
      window.location.assign(data.user.role === 'ADMIN' ? '/studio' : '/account');
    } catch (err) {
      setError(err.message || 'Could not sign in.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="portal-wrap">
      <Link className="brand portal-brand" href="/">ShopMate</Link>
      <section className="portal-card">
        <p className="eyebrow">{register ? 'Create your account' : 'Welcome back'}</p>
        <h1>{register ? 'Join ShopMate' : 'Sign in'}</h1>
        <p className="muted">{register ? 'Create a customer account to keep track of your orders.' : 'Sign in with your email address and password.'}</p>
        <form className="portal-form" onSubmit={submit}>
          {register && <><label className="label" htmlFor="auth-name">Name</label><input className="field" id="auth-name" name="name" minLength={2} maxLength={100} autoComplete="name" required /></>}
          <label className="label" htmlFor="auth-email">Email</label>
          <input className="field" id="auth-email" name="email" type="email" autoComplete="email" required />
          {register && <><label className="label" htmlFor="auth-phone">Phone</label><input className="field" id="auth-phone" name="phone" type="tel" autoComplete="tel" /></>}
          <label className="label" htmlFor="auth-password">Password</label>
          <input className="field" id="auth-password" name="password" type="password" minLength={register ? 12 : 1} autoComplete={register ? 'new-password' : 'current-password'} required />
          {register && <p className="muted">Use at least 12 characters.</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
        </form>
        <button className="text-button" type="button" onClick={() => { setRegister(!register); setError(''); }}>
          {register ? 'Already have an account? Sign in' : 'New here? Create an account'}
        </button>
        <Link className="portal-back" href="/">Back to shop</Link>
      </section>
    </main>
  );
}
