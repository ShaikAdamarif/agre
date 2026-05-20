export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { stampPdf } from '@/lib/pdf';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  const s = await getSession();
  if (!s || s.role !== 'admin') return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const form = await req.formData();
  const kind = String(form.get('kind') || '');
  const clientId = Number(form.get('clientId'));
  const amount = form.get('amount') ? Number(form.get('amount')) : undefined;
  const file = form.get('file') as File | null;

  if (!['payment','cancellation','reagreement'].includes(kind)) return NextResponse.json({ error: 'Invalid kind' }, { status: 400 });
  if (!clientId) return NextResponse.json({ error: 'Select a client' }, { status: 400 });
  if (!file) return NextResponse.json({ error: 'Upload a PDF' }, { status: 400 });
  if (kind === 'payment' && !(amount && amount > 0)) return NextResponse.json({ error: 'Enter a valid amount' }, { status: 400 });

  const exists = (await sql`SELECT 1 FROM clients WHERE id = ${clientId} AND status = 'approved'`) as any[];
  if (!exists.length) return NextResponse.json({ error: 'Client not found' }, { status: 404 });

  const inputBytes = new Uint8Array(await file.arrayBuffer());
  let stamped: Uint8Array;
  try { stamped = await stampPdf(inputBytes, kind as any, amount); }
  catch (e: any) { return NextResponse.json({ error: 'Could not process PDF: ' + (e?.message || 'unknown') }, { status: 400 }); }

  const buf = Buffer.from(stamped);
  await sql`INSERT INTO documents (client_id, kind, filename, amount, data) VALUES (${clientId}, ${kind}, ${file.name}, ${amount ?? null}, ${buf})`;
  return NextResponse.json({ ok: true });
}
