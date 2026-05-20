export const dynamic = 'force-dynamic';
import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { sql } from '@/lib/db';

export async function POST(req: Request) {
  const { name, email, phone, password } = await req.json();
  if (!name || !email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: 'Password too short' }, { status: 400 });
  try {
    const hash = await bcrypt.hash(password, 10);
    await sql`INSERT INTO clients (name, email, phone, password_hash, status) VALUES (${name}, ${email.toLowerCase()}, ${phone||null}, ${hash}, 'pending')`;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    if (String(e?.message).includes('duplicate')) return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 });
  }
}
