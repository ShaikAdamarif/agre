export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const s = await getSession();
  if (!s) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const id = Number(params.id);
  const rows = await sql`SELECT client_id, filename, data FROM documents WHERE id = ${id} LIMIT 1` as any[];
  const d = rows[0];
  if (!d) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (s.role === 'client' && d.client_id !== s.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  return new NextResponse(d.data, { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${d.filename}"` } });
}
