import { NextResponse } from 'next/server';
import { refreshToken } from '../../../../lib/ig';

export const dynamic = 'force-dynamic';

// Vercel Cron이 매주 호출해서 토큰 만료를 막음
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  try {
    return NextResponse.json(await refreshToken());
  } catch (e) {
    return NextResponse.json({ refreshed: false, reason: e.message });
  }
}
