import { NextResponse } from 'next/server';
import { passwordHash, COOKIE } from '../../../lib/auth';

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  const pw = process.env.APP_PASSWORD;
  if (!pw || password !== pw) {
    return NextResponse.json({ error: '비밀번호가 맞지 않아요.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, await passwordHash(pw), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 180,
  });
  return res;
}
