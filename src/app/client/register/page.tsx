'use client';
import { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/Logo';
import Sparkles from '@/components/Sparkles';

export default function ClientRegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const res = await fetch('/api/auth/client-register', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setBusy(false);
    const j = await res.json().catch(() => ({}));
    if (res.ok) setMsg({ type: 'ok', text: 'Registration submitted. Please wait until the admin approves your account before logging in.' });
    else setMsg({ type: 'err', text: j.error || 'Registration failed' });
  }

  return (
    <main className="relative min-h-screen">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#fffbea,#fff)]" />
      <Sparkles count={20} />
      <header className="mx-auto flex max-w-6xl items-center justify-between p-6"><Logo /><Link href="/" className="btn-ghost">Home</Link></header>
      <div className="mx-auto max-w-md px-6 py-10">
        <div className="gold-border">
          <div className="card">
            <h1 className="mb-2 text-2xl font-black gold-text">Client Registration</h1>
            <p className="mb-6 text-sm text-gold-800/70">Your account will be reviewed by the admin before login is enabled.</p>
            <form onSubmit={submit} className="space-y-4">
              <div><label className="label">Full Name</label><input className="input" required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} /></div>
              <div><label className="label">Email</label><input className="input" type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} /></div>
              <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} /></div>
              <div><label className="label">Password</label><input className="input" type="password" required minLength={6} value={form.password} onChange={e=>setForm({...form,password:e.target.value})} /></div>
              {msg && <div className={`rounded-md border px-3 py-2 text-sm ${msg.type==='ok'?'border-green-300 bg-green-50 text-green-800':'border-red-300 bg-red-50 text-red-700'}`}>{msg.text}</div>}
              <button className="btn-gold w-full" disabled={busy}>{busy ? <span className="spinner" /> : 'Submit Registration'}</button>
            </form>
            <div className="mt-6 text-sm">
              <Link href="/client/login" className="text-gold-700 underline">Already approved? Login</Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
