'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Logo from '@/components/Logo';

type Doc = { id:number; filename:string; amount?:number; created_at:string };
type View = 'home' | 'payment' | 'cancellation' | 'change-password';

export default function ClientDashboard() {
  const router = useRouter();
  const [view, setView] = useState<View>('home');
  const [email, setEmail] = useState('');

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(j => {
      if (!j.session || j.session.role !== 'client') router.push('/client/login');
      else setEmail(j.session.email);
    });
  }, []);

  async function logout() { await fetch('/api/auth/logout',{method:'POST'}); router.push('/'); }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,#fffbea,#fff)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="hidden text-sm font-semibold text-gold-700 sm:inline">{email}</span>
          <button onClick={logout} className="btn-ghost">Logout</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 pb-12">
        {view === 'home' && (
          <>
            <h1 className="mb-2 text-3xl font-black gold-text">Welcome to your portal</h1>
            <p className="mb-8 text-gold-800/70">Manage your service agreements and payment receipts.</p>
            <div className="grid gap-5 sm:grid-cols-2">
              <ActionCard title="Successful Payments" subtitle="View stamped payment receipts sent by admin" cta="View" onClick={()=>setView('payment')} />
              <ActionCard title="Cancellation PDFs" subtitle="View cancelled agreements sent by admin" cta="View" onClick={()=>setView('cancellation')} />
              <ActionCard title="Sign Your Service Agreement" subtitle="Open the secure signing portal" cta="Open Signing Portal"
                onClick={()=>window.open('https://clint-service-aggrement-gws.netlify.app/','_blank','noopener')} />
              <ActionCard title="Change Password" subtitle="Update the password for your account" cta="Change" onClick={()=>setView('change-password')} />
            </div>
          </>
        )}

        {(view === 'payment' || view === 'cancellation') && (
          <DocList kind={view} onBack={()=>setView('home')} />
        )}

        {view === 'change-password' && <ChangePassword onBack={()=>setView('home')} />}
      </div>
    </main>
  );
}

function ActionCard({ title, subtitle, cta, onClick }:{ title:string;subtitle:string;cta:string;onClick:()=>void }) {
  return (
    <div className="gold-border"><div className="card flex h-full flex-col justify-between gap-4">
      <div>
        <h3 className="mb-1 text-lg font-bold text-gold-900">{title}</h3>
        <p className="text-sm text-gold-800/70">{subtitle}</p>
      </div>
      <button onClick={onClick} className="btn-gold self-start">{cta}</button>
    </div></div>
  );
}

function DocList({ kind, onBack }:{ kind:'payment'|'cancellation'; onBack:()=>void }) {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{
    fetch(`/api/client/documents?kind=${kind}`).then(r=>r.json()).then(j=>{ setDocs(j.documents||[]); setLoading(false); });
  }, [kind]);
  const title = kind === 'payment' ? 'Successful Payments' : 'Cancellation PDFs';
  return (
    <div>
      <button onClick={onBack} className="btn-ghost mb-4">← Back</button>
      <h2 className="mb-4 text-2xl font-black gold-text">{title}</h2>
      {loading ? <div className="card">Loading…</div> : docs.length === 0 ? (
        <div className="card text-gold-800/70">Nothing here yet. Documents sent by the admin will appear here.</div>
      ) : (
        <div className="grid gap-3">
          {docs.map(d => (
            <div key={d.id} className="gold-border"><div className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-semibold text-gold-900">{d.filename}</div>
                <div className="text-xs text-gold-700/70">Received: {new Date(d.created_at).toLocaleString()}{d.amount?` • Amount: INR ${Number(d.amount).toLocaleString('en-IN')}`:''}</div>
              </div>
              <a className="btn-gold" target="_blank" rel="noopener" href={`/api/documents/${d.id}`}>Open PDF</a>
            </div></div>
          ))}
        </div>
      )}
    </div>
  );
}

function ChangePassword({ onBack }:{ onBack:()=>void }) {
  const [currentPassword, setCur] = useState('');
  const [newPassword, setNew] = useState('');
  const [msg, setMsg] = useState<{type:'ok'|'err';text:string}|null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null); setBusy(true);
    const res = await fetch('/api/auth/change-password',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ currentPassword, newPassword }) });
    setBusy(false);
    const j = await res.json().catch(()=>({}));
    if (res.ok) { setMsg({type:'ok',text:'Password updated successfully.'}); setCur(''); setNew(''); }
    else setMsg({type:'err',text:j.error||'Update failed'});
  }
  return (
    <div>
      <button onClick={onBack} className="btn-ghost mb-4">← Back</button>
      <div className="gold-border max-w-md"><div className="card">
        <h2 className="mb-4 text-2xl font-black gold-text">Change Password</h2>
        <form onSubmit={submit} className="space-y-4">
          <div><label className="label">Current Password</label><input className="input" type="password" required value={currentPassword} onChange={e=>setCur(e.target.value)} /></div>
          <div><label className="label">New Password</label><input className="input" type="password" required minLength={6} value={newPassword} onChange={e=>setNew(e.target.value)} /></div>
          {msg && <div className={`rounded-md border px-3 py-2 text-sm ${msg.type==='ok'?'border-green-300 bg-green-50 text-green-800':'border-red-300 bg-red-50 text-red-700'}`}>{msg.text}</div>}
          <button className="btn-gold w-full" disabled={busy}>{busy ? <span className="spinner" /> : 'Update Password'}</button>
        </form>
      </div></div>
    </div>
  );
}
