export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'client') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { searchParams } = new URL(req.url);
  const kind = searchParams.get('kind');
  if (!kind || !['payment','cancellation','reagreement'].includes(kind)) return NextResponse.json({ error: 'Bad kind' }, { status: 400 });
  const rows = await sql`SELECT id, filename, amount, created_at FROM documents WHERE client_id = ${s.id} AND kind = ${kind} ORDER BY created_at DESC`;
  return NextResponse.json({ documents: rows });
}
