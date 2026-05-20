export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'client') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { currentPassword, newPassword } = await req.json();
  if (!newPassword || newPassword.length < 6) return NextResponse.json({ error: 'New password too short' }, { status: 400 });
  const rows = await sql`SELECT password_hash FROM clients WHERE id = ${s.id} LIMIT 1` as any[];
  if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const ok = await bcrypt.compare(currentPassword || '', rows[0].password_hash);
  if (!ok) return NextResponse.json({ error: 'Current password is incorrect' }, { status: 403 });
  const hash = await bcrypt.hash(newPassword, 10);
  await sql`UPDATE clients SET password_hash = ${hash} WHERE id = ${s.id}`;
  return NextResponse.json({ ok: true });
}
