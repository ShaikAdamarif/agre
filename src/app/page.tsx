import Link from 'next/link';
import Sparkles from '@/components/Sparkles';
import Logo from '@/components/Logo';

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* background */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,#fffbea_0%,#fff_50%,#fffbea_100%)]" />
      <Sparkles count={40} />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Logo />
        <nav className="flex items-center gap-3">
          <Link href="/client/login" className="btn-ghost">Client Login</Link>
          <Link href="/admin/login" className="btn-gold">Admin</Link>
        </nav>
      </header>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pt-16 pb-24 text-center">
        <p className="mb-4 inline-block rounded-full border border-gold-300 bg-white/70 px-4 py-1 text-xs font-semibold tracking-widest text-gold-700">PREMIUM CLIENT PORTAL</p>
        <h1 className="mb-6 text-5xl md:text-7xl font-black leading-tight">
          <span className="gold-text">Golden Web Solutions</span>
        </h1>
        <p className="mx-auto mb-10 max-w-2xl text-lg text-gold-800/80">
          A secure portal for our valued clients — manage your service agreements, payment receipts, and account documents in one professional place.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/client/register" className="btn-gold">Register as Client</Link>
          <Link href="/client/login" className="btn-ghost">Already a Client? Login</Link>
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { t: 'Service Agreements', d: 'Sign and track your service agreements digitally.' },
            { t: 'Payment Receipts', d: 'Officially stamped payment-successful PDFs delivered to your portal.' },
            { t: 'Secure Records', d: 'All your documents in one private, admin-approved client account.' },
          ].map((c) => (
            <div key={c.t} className="gold-border">
              <div className="card">
                <h3 className="mb-2 text-lg font-bold text-gold-800">{c.t}</h3>
                <p className="text-sm text-gold-900/70">{c.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="relative z-10 border-t border-gold-200/60 py-8 text-center text-sm text-gold-700">
        © {new Date().getFullYear()} Golden Web Solutions India. All rights reserved.
      </footer>
    </main>
  );
}
