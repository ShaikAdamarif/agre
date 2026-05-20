'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '@/components/Logo';
import Sparkles from '@/components/Sparkles';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(''); setBusy(true);
    const res = await fetch('/api/auth/admin-login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setBusy(false);
    if (res.ok) router.push('/admin/dashboard');
    else { const j = await res.json().catch(() => ({})); setErr(j.error || 'Invalid credentials'); }
  }

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#fffbea,#fff)]" />
      <Sparkles count={20} />
      <header className="mx-auto flex max-w-6xl items-center justify-between p-6"><Logo /><Link href="/" className="btn-ghost">Home</Link></header>
      <div className="mx-auto max-w-md px-6 py-10">
        <div className="gold-border">
          <div className="card">
            <h1 className="mb-2 text-2xl font-black gold-text">Admin Login</h1>
            <p className="mb-6 text-sm text-gold-800/70">Authorized personnel only.</p>
            <form onSubmit={submit} className="space-y-4">
              <div><label className="label">Email</label><input className="input" type="email" required value={email} onChange={e=>setEmail(e.target.value)} /></div>
              <div><label className="label">Password</label><input className="input" type="password" required value={password} onChange={e=>setPassword(e.target.value)} /></div>
              {err && <div className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">{err}</div>}
              <button className="btn-gold w-full" disabled={busy}>{busy ? <span className="spinner" /> : 'Login'}</button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
