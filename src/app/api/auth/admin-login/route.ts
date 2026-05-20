export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { signSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: Request) {
  const { email, password } = await req.json();
  const adminEmail = process.env.ADMIN_EMAIL || 'goldenwebsolutionsindia@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || '1018na29@NNAA';
  if (email !== adminEmail || password !== adminPassword) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
  const token = await signSession({ role: 'admin', email });
  await setSessionCookie(token);
  return NextResponse.json({ ok: true });
}
