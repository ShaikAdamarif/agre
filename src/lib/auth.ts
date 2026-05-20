import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const secret = () => new TextEncoder().encode(process.env.JWT_SECRET || 'dev-secret-change-me');
export type Session = { role: 'admin' | 'client'; id?: number; email: string };

export async function signSession(s: Session) {
  return await new SignJWT(s as any)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret());
}
export async function verifySession(token: string | undefined): Promise<Session | null> {
  if (!token) return null;
  try { const { payload } = await jwtVerify(token, secret()); return payload as any; }
  catch { return null; }
}
export async function getSession(): Promise<Session | null> {
  return verifySession(cookies().get('session')?.value);
}
export async function setSessionCookie(token: string) {
  cookies().set('session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60*60*24*7 });
}
export async function clearSessionCookie() { cookies().delete('session'); }
