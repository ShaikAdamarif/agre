'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Logo from '@/components/Logo';

type Client = { id:number; name:string; email:string; phone?:string; status?:string; created_at:string };
type Tab = 'pending' | 'payment' | 'cancellation' | 'reagreement';

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('pending');
  const [pending, setPending] = useState<Client[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [p, c] = await Promise.all([
      fetch('/api/admin/pending').then(r => r.ok ? r.json() : { clients: [], unauthorized: r.status === 401 }),
      fetch('/api/admin/clients').then(r => r.ok ? r.json() : { clients: [] }),
    ]);
    if (p.unauthorized) { router.push('/admin/login'); return; }
    setPending(p.clients || []);
    setClients(c.clients || []);
    setLoading(false);
  }

  useEffect(() => { loadAll(); }, []);

  async function decide(id: number, action: 'approve' | 'reject') {
    await fetch('/api/admin/approve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, action }) });
    loadAll();
  }
  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,#fffbea,#fff)]">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gold-700">Admin</span>
          <button onClick={logout} className="btn-ghost">Logout</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 pb-12">
        <div className="mb-6 flex flex-wrap gap-2">
          <TabButton label={`Pending Registrations${pending.length?` (${pending.length})`:''}`} active={tab==='pending'} onClick={()=>setTab('pending')} />
          <TabButton label="Successful Payment" active={tab==='payment'} onClick={()=>setTab('payment')} />
          <TabButton label="Cancellation Agreement" active={tab==='cancellation'} onClick={()=>setTab('cancellation')} />
          <TabButton label="Re-Agreement" active={tab==='reagreement'} onClick={()=>setTab('reagreement')} />
        </div>

        {loading ? <div className="card">Loading…</div> : (
          <>
            {tab === 'pending' && <PendingPanel pending={pending} onDecide={decide} />}
            {tab === 'payment' && <SendPdfPanel kind="payment" clients={clients} />}
            {tab === 'cancellation' && <SendPdfPanel kind="cancellation" clients={clients} />}
            {tab === 'reagreement' && <SendPdfPanel kind="reagreement" clients={clients} />}
          </>
        )}
      </div>
    </main>
  );
}

function TabButton({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return <button onClick={onClick} className={active ? 'btn-gold' : 'btn-ghost'}>{label}</button>;
}

function PendingPanel({ pending, onDecide }: { pending: Client[]; onDecide: (id:number,a:'approve'|'reject')=>void }) {
  if (!pending.length) return <div className="card text-gold-800/70">No pending registrations.</div>;
  return (
    <div className="grid gap-4">
      {pending.map(c => (
        <div key={c.id} className="gold-border"><div className="card flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-lg font-bold text-gold-900">{c.name}</div>
            <div className="text-sm text-gold-800/70">{c.email}{c.phone?` • ${c.phone}`:''}</div>
            <div className="text-xs text-gold-700/60">Registered: {new Date(c.created_at).toLocaleString()}</div>
          </div>
          <div className="flex gap-2">
            <button className="btn-gold" onClick={()=>onDecide(c.id,'approve')}>Approve</button>
            <button className="btn-ghost" onClick={()=>onDecide(c.id,'reject')}>Reject</button>
          </div>
        </div></div>
      ))}
    </div>
  );
}

function SendPdfPanel({ kind, clients }: { kind: 'payment'|'cancellation'|'reagreement'; clients: Client[] }) {
  const [step, setStep] = useState<1|2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [amount, setAmount] = useState('');
  const [clientId, setClientId] = useState<number | ''>('');
  const [msg, setMsg] = useState<{type:'ok'|'err';text:string}|null>(null);
  const [busy, setBusy] = useState(false);

  const titles: Record<string,string> = {
    payment: 'Successful Payment',
    cancellation: 'Cancellation Agreement',
    reagreement: 'Re-Agreement',
  };
  const stamps: Record<string,string> = {
    payment: 'A red circular "PAYMENT SUCCESSFUL" stamp with the total amount will be applied to every page.',
    cancellation: 'A red diagonal "AGREEMENT HAS BEEN CANCELLED" stamp will be applied to every page.',
    reagreement: 'A green "RE-AGREEMENT" stamp will be applied to every page.',
  };

  function next(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!file) { setMsg({type:'err',text:'Please upload a PDF.'}); return; }
    if (kind === 'payment' && !(Number(amount) > 0)) { setMsg({type:'err',text:'Enter a valid total amount.'}); return; }
    setStep(2);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    if (!clientId) { setMsg({type:'err',text:'Select a client.'}); return; }
    setBusy(true);
    const fd = new FormData();
    fd.append('kind', kind);
    fd.append('clientId', String(clientId));
    if (kind === 'payment') fd.append('amount', amount);
    fd.append('file', file!);
    const res = await fetch('/api/admin/send-pdf', { method: 'POST', body: fd });
    setBusy(false);
    const j = await res.json().catch(()=>({}));
    if (res.ok) {
      setMsg({type:'ok', text:'Stamped PDF sent to client successfully.'});
      setStep(1); setFile(null); setAmount(''); setClientId('');
    } else setMsg({type:'err', text: j.error || 'Failed to send'});
  }

  return (
    <div className="gold-border"><div className="card">
      <h2 className="mb-1 text-xl font-black gold-text">{titles[kind]}</h2>
      <p className="mb-6 text-sm text-gold-800/70">{stamps[kind]}</p>

      {step === 1 ? (
        <form onSubmit={next} className="space-y-4">
          {kind === 'payment' && (
            <div><label className="label">Total Amount (INR)</label>
              <input className="input" type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} required />
            </div>
          )}
          <div>
            <label className="label">Upload PDF</label>
            <input className="input" type="file" accept="application/pdf" onChange={e=>setFile(e.target.files?.[0] || null)} required />
            {file && <div className="mt-1 text-xs text-gold-700">Selected: {file.name}</div>}
          </div>
          {msg && <Notice msg={msg} />}
          <button className="btn-gold">Next: Select Client</button>
        </form>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label">Select Client</label>
            <select className="input" value={clientId} onChange={e=>setClientId(Number(e.target.value))} required>
              <option value="">-- Choose a client --</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
            </select>
          </div>
          {msg && <Notice msg={msg} />}
          <div className="flex gap-2">
            <button type="button" className="btn-ghost" onClick={()=>setStep(1)} disabled={busy}>Back</button>
            <button className="btn-gold" disabled={busy}>{busy ? <span className="spinner" /> : 'Stamp & Send to Client'}</button>
          </div>
        </form>
      )}
    </div></div>
  );
}

function Notice({ msg }: { msg: {type:'ok'|'err';text:string} }) {
  return <div className={`rounded-md border px-3 py-2 text-sm ${msg.type==='ok'?'border-green-300 bg-green-50 text-green-800':'border-red-300 bg-red-50 text-red-700'}`}>{msg.text}</div>;
}
