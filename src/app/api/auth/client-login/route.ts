export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { signSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const rows = await sql`SELECT id, email, password_hash, status FROM clients WHERE email = ${String(email||'').toLowerCase()} LIMIT 1` as any[];
  const u = rows[0];
  if (!u) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  if (u.status !== 'approved') return NextResponse.json({ error: u.status === 'rejected' ? 'Your registration was rejected.' : 'Your registration is pending admin approval.' }, { status: 403 });
  const token = await signSession({ role: 'client', id: u.id, email: u.email });
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
