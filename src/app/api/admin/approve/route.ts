export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id, action } = await req.json();
  if (!id || !['approve', 'reject'].includes(action)) return NextResponse.json({ error: 'Bad request' }, { status: 400 });
  const status = action === 'approve' ? 'approved' : 'rejected';
  await sql`UPDATE clients SET status = ${status} WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
