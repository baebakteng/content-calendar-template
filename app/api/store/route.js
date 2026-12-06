import { NextResponse } from 'next/server';
import { getAll, savePlan, deletePlan, setAd } from '../../../lib/store';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(await getAll());
  } catch (e) {
    return NextResponse.json({ plans: [], ad: {}, error: e.message });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    if (body.action === 'savePlan') {
      const p = body.plan || {};
      if (!p.id || !/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) {
        return NextResponse.json({ error: '날짜가 올바르지 않아요.' }, { status: 400 });
      }
      await savePlan({
        id: String(p.id),
        date: p.date,
        title: String(p.title || '').slice(0, 200),
        memo: String(p.memo || '').slice(0, 2000),
        isAd: !!p.isAd,
        done: !!p.done,
        image: typeof p.image === 'string' && p.image.startsWith('data:image/') ? p.image : '',
      });
    } else if (body.action === 'deletePlan') {
      await deletePlan(String(body.id));
    } else if (body.action === 'setAd') {
      await setAd(String(body.mediaId), !!body.value);
    } else {
      return NextResponse.json({ error: 'unknown action' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
