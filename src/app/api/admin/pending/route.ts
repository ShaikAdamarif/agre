export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  const s = await getSession();
  if (!s || s.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const rows = await sql`SELECT id, name, email, phone, created_at FROM clients WHERE status = 'pending' ORDER BY created_at DESC`;
  return NextResponse.json({ clients: rows });
}
