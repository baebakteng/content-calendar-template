import { NextResponse } from 'next/server';
import { passwordHash, COOKIE } from './lib/auth';

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  const pw = process.env.APP_PASSWORD;
  if (!pw) return NextResponse.next(); // 비밀번호를 안 정했으면 잠금 없음
  if (pathname.startsWith('/login') || pathname.startsWith('/api/login')) return NextResponse.next();
  if (pathname.startsWith('/api/cron')) return NextResponse.next(); // 크론은 자체 인증

  const cookie = req.cookies.get(COOKIE)?.value;
  if (cookie && cookie === (await passwordHash(pw))) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  return NextResponse.redirect(new URL('/login', req.url));
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|manifest.webmanifest).*)'],
};
